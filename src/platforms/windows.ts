/**
 * Windows UI Automation Bridge
 * 
 * Uses PowerShell to access Windows UI Automation API
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import {
  Platform,
  PlatformBridge,
  UIElement,
  SearchCriteria,
  ClickOptions,
  TypeOptions,
  Point
} from '../types';

const execAsync = promisify(exec);

export class WindowsBridge implements PlatformBridge {
  getPlatform(): Platform {
    return 'win32';
  }

  async getApplications(): Promise<UIElement[]> {
    try {
      // Use PowerShell to get running processes with windows
      const script = `
        Add-Type -AssemblyName UIAutomationClient
        $automation = [System.Windows.Automation.AutomationElement]::RootElement
        $windows = $automation.FindAll(
          [System.Windows.Automation.TreeScope]::Children,
          [System.Windows.Automation.Condition]::TrueCondition
        )
        $windows | Where-Object { $_.Current.Name -ne '' } | ForEach-Object {
          $_.Current.Name
        }
      `;
      
      const { stdout } = await execAsync(`powershell -Command "${script.replace(/\n/g, ' ')}"`);
      const appNames = stdout.trim().split('\n').filter(name => name);
      
      const apps: UIElement[] = [];
      const seen = new Set<string>();
      
      for (const name of appNames) {
        const cleanName = name.trim();
        if (cleanName && !seen.has(cleanName)) {
          seen.add(cleanName);
          apps.push(await this.createApplicationElement(cleanName));
        }
      }
      
      return apps;
    } catch (error) {
      console.error('Error getting applications:', error);
      return [];
    }
  }

  async getApplication(identifier: string): Promise<UIElement | null> {
    try {
      const script = `
        Add-Type -AssemblyName UIAutomationClient
        $automation = [System.Windows.Automation.AutomationElement]::RootElement
        $condition = New-Object System.Windows.Automation.PropertyCondition(
          [System.Windows.Automation.AutomationElement]::NameProperty,
          "${identifier}"
        )
        $element = $automation.FindFirst([System.Windows.Automation.TreeScope]::Children, $condition)
        if ($element) { $element.Current.Name }
      `;
      
      const { stdout } = await execAsync(`powershell -Command "${script.replace(/\n/g, ' ')}"`);
      
      if (stdout.trim()) {
        return await this.createApplicationElement(identifier);
      }
      
      return null;
    } catch (error) {
      console.error('Error getting application:', error);
      return null;
    }
  }

  async getFocusedApplication(): Promise<UIElement | null> {
    try {
      const script = `
        Add-Type -AssemblyName UIAutomationClient
        $focused = [System.Windows.Automation.AutomationElement]::FocusedElement
        if ($focused) {
          $window = $focused
          while ($window.Current.ControlType.Id -ne 50032) {
            $parent = [System.Windows.Automation.TreeWalker]::ControlViewWalker.GetParent($window)
            if (-not $parent) { break }
            $window = $parent
          }
          $window.Current.Name
        }
      `;
      
      const { stdout } = await execAsync(`powershell -Command "${script.replace(/\n/g, ' ')}"`);
      const appName = stdout.trim();
      
      if (appName) {
        return await this.createApplicationElement(appName);
      }
      
      return null;
    } catch (error) {
      console.error('Error getting focused application:', error);
      return null;
    }
  }

  async findElements(root: UIElement, criteria: SearchCriteria): Promise<UIElement[]> {
    const results: UIElement[] = [];
    const maxDepth = criteria.maxDepth ?? 10;
    
    const search = (element: UIElement, depth: number) => {
      if (depth > maxDepth) return;
      
      let matches = true;
      
      if (criteria.role && element.role !== criteria.role) {
        matches = false;
      }
      
      if (criteria.title) {
        if (criteria.title instanceof RegExp) {
          if (!element.title || !criteria.title.test(element.title)) {
            matches = false;
          }
        } else {
          if (criteria.partial) {
            if (!element.title || !element.title.includes(criteria.title)) {
              matches = false;
            }
          } else {
            if (element.title !== criteria.title) {
              matches = false;
            }
          }
        }
      }
      
      if (matches) {
        results.push(element);
      }
      
      for (const child of element.children) {
        search(child, depth + 1);
      }
    };
    
    search(root, 0);
    return results;
  }

  async getElementAtPoint(point: Point): Promise<UIElement | null> {
    try {
      const script = `
        Add-Type -AssemblyName UIAutomationClient
        $element = [System.Windows.Automation.AutomationElement]::FromPoint(
          [System.Windows.Point]::new(${point.x}, ${point.y})
        )
        if ($element) { $element.Current.Name }
      `;
      
      const { stdout } = await execAsync(`powershell -Command "${script.replace(/\n/g, ' ')}"`);
      const name = stdout.trim();
      
      if (name) {
        return {
          id: `element-${name}`,
          role: 'unknown',
          title: name,
          enabled: true,
          focused: false,
          children: []
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting element at point:', error);
      return null;
    }
  }

  async click(element: UIElement, options?: ClickOptions): Promise<void> {
    if (options?.delayBefore) {
      await new Promise(resolve => setTimeout(resolve, options.delayBefore));
    }

    try {
      const script = `
        Add-Type -AssemblyName UIAutomationClient
        $automation = [System.Windows.Automation.AutomationElement]::RootElement
        $condition = New-Object System.Windows.Automation.PropertyCondition(
          [System.Windows.Automation.AutomationElement]::NameProperty,
          "${element.title}"
        )
        $target = $automation.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $condition)
        if ($target) {
          $invokePattern = $target.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
          $invokePattern.Invoke()
        }
      `;
      
      await execAsync(`powershell -Command "${script.replace(/\n/g, ' ')}"`);
    } catch (error) {
      console.error('Error clicking element:', error);
      throw error;
    }

    if (options?.delayAfter) {
      await new Promise(resolve => setTimeout(resolve, options.delayAfter));
    }
  }

  async type(element: UIElement, text: string, options?: TypeOptions): Promise<void> {
    if (options?.delayBefore) {
      await new Promise(resolve => setTimeout(resolve, options.delayBefore));
    }

    try {
      const script = `
        Add-Type -AssemblyName UIAutomationClient
        $automation = [System.Windows.Automation.AutomationElement]::RootElement
        $condition = New-Object System.Windows.Automation.PropertyCondition(
          [System.Windows.Automation.AutomationElement]::NameProperty,
          "${element.title}"
        )
        $target = $automation.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $condition)
        if ($target) {
          $valuePattern = $target.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
          $valuePattern.SetValue("${text.replace(/"/g, '""')}")
        }
      `;
      
      await execAsync(`powershell -Command "${script.replace(/\n/g, ' ')}"`);
    } catch (error) {
      console.error('Error typing into element:', error);
      throw error;
    }

    if (options?.delayAfter) {
      await new Promise(resolve => setTimeout(resolve, options.delayAfter));
    }
  }

  async focus(element: UIElement): Promise<void> {
    try {
      const script = `
        Add-Type -AssemblyName UIAutomationClient
        $automation = [System.Windows.Automation.AutomationElement]::RootElement
        $condition = New-Object System.Windows.Automation.PropertyCondition(
          [System.Windows.Automation.AutomationElement]::NameProperty,
          "${element.title}"
        )
        $target = $automation.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $condition)
        if ($target) {
          $target.SetFocus()
        }
      `;
      
      await execAsync(`powershell -Command "${script.replace(/\n/g, ' ')}"`);
    } catch (error) {
      console.error('Error focusing element:', error);
      throw error;
    }
  }

  async getProperty(element: UIElement, property: string): Promise<any> {
    try {
      const script = `
        Add-Type -AssemblyName UIAutomationClient
        $automation = [System.Windows.Automation.AutomationElement]::RootElement
        $condition = New-Object System.Windows.Automation.PropertyCondition(
          [System.Windows.Automation.AutomationElement]::NameProperty,
          "${element.title}"
        )
        $target = $automation.FindFirst([System.Windows.Automation.TreeScope]::Descendants, $condition)
        if ($target) {
          $target.Current.${property}
        }
      `;
      
      const { stdout } = await execAsync(`powershell -Command "${script.replace(/\n/g, ' ')}"`);
      return stdout.trim();
    } catch (error) {
      console.error('Error getting property:', error);
      return null;
    }
  }

  async setProperty(element: UIElement, property: string, value: any): Promise<void> {
    console.warn('setProperty not fully implemented for Windows');
  }

  private async createApplicationElement(appName: string): Promise<UIElement> {
    try {
      const script = `
        Add-Type -AssemblyName UIAutomationClient
        $automation = [System.Windows.Automation.AutomationElement]::RootElement
        $condition = New-Object System.Windows.Automation.PropertyCondition(
          [System.Windows.Automation.AutomationElement]::NameProperty,
          "${appName}"
        )
        $window = $automation.FindFirst([System.Windows.Automation.TreeScope]::Children, $condition)
        if ($window) {
          $children = $window.FindAll([System.Windows.Automation.TreeScope]::Children, [System.Windows.Automation.Condition]::TrueCondition)
          $children.Count
        }
      `;
      
      const { stdout } = await execAsync(`powershell -Command "${script.replace(/\n/g, ' ')}"`);
      const childCount = parseInt(stdout.trim()) || 0;
      
      return {
        id: `app-${appName}`,
        role: 'window',
        title: appName,
        enabled: true,
        focused: false,
        children: [],
        nativeHandle: { appName }
      };
    } catch (error) {
      return {
        id: `app-${appName}`,
        role: 'window',
        title: appName,
        enabled: true,
        focused: false,
        children: [],
        nativeHandle: { appName }
      };
    }
  }
}
