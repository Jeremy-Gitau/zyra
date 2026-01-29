/**
 * macOS Accessibility API Bridge
 * 
 * This uses native macOS Accessibility APIs via AppleScript and shell commands.
 * For production, this should use native bindings (node-ffi or N-API).
 */

import { execSync, exec } from 'child_process';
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

export class MacOSBridge implements PlatformBridge {
  getPlatform(): Platform {
    return 'darwin';
  }

  async getApplications(): Promise<UIElement[]> {
    try {
      // Use AppleScript to get running applications
      const script = 'tell application "System Events" to get name of (every process whose background only is false)';
      
      const { stdout } = await execAsync(`osascript -e '${script}'`);
      const appNames = stdout.trim().split(', ');
      
      const apps: UIElement[] = [];
      for (const name of appNames) {
        if (name) {
          apps.push(await this.createApplicationElement(name));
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
      // Check if application is running
      const script = `tell application "System Events" to get exists of process "${identifier}"`;
      
      const { stdout } = await execAsync(`osascript -e '${script}'`);
      
      if (stdout.trim() === 'true') {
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
      const script = 'tell application "System Events" to get name of first process whose frontmost is true';
      
      const { stdout } = await execAsync(`osascript -e '${script}'`);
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
      
      // Check if element matches criteria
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
      
      if (criteria.value) {
        if (criteria.value instanceof RegExp) {
          if (!element.value || !criteria.value.test(element.value)) {
            matches = false;
          }
        } else {
          if (element.value !== criteria.value) {
            matches = false;
          }
        }
      }
      
      if (matches) {
        results.push(element);
      }
      
      // Search children
      for (const child of element.children) {
        search(child, depth + 1);
      }
    };
    
    search(root, 0);
    return results;
  }

  async getElementAtPoint(point: Point): Promise<UIElement | null> {
    // This would require native bindings to implement properly
    // For now, return null
    console.warn('getElementAtPoint not yet implemented for macOS');
    return null;
  }

  async click(element: UIElement, options?: ClickOptions): Promise<void> {
    if (options?.delayBefore) {
      await new Promise(resolve => setTimeout(resolve, options.delayBefore));
    }

    try {
      // Use AppleScript to click the element
      const appName = this.getAppNameFromElement(element);
      const script = `
        tell application "System Events"
          tell process "${appName}"
            click ${this.getElementPath(element)}
          end tell
        end tell
      `;
      
      await execAsync(`osascript -e '${script.replace(/\n/g, ' ')}'`);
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
      const appName = this.getAppNameFromElement(element);
      const script = `
        tell application "System Events"
          tell process "${appName}"
            set value of ${this.getElementPath(element)} to "${text}"
          end tell
        end tell
      `;
      
      await execAsync(`osascript -e '${script.replace(/\n/g, ' ')}'`);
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
      const appName = this.getAppNameFromElement(element);
      const script = `
        tell application "System Events"
          tell process "${appName}"
            set focused of ${this.getElementPath(element)} to true
          end tell
        end tell
      `;
      
      await execAsync(`osascript -e '${script.replace(/\n/g, ' ')}'`);
    } catch (error) {
      console.error('Error focusing element:', error);
      throw error;
    }
  }

  async getProperty(element: UIElement, property: string): Promise<any> {
    try {
      const appName = this.getAppNameFromElement(element);
      const script = `
        tell application "System Events"
          tell process "${appName}"
            get ${property} of ${this.getElementPath(element)}
          end tell
        end tell
      `;
      
      const { stdout } = await execAsync(`osascript -e '${script.replace(/\n/g, ' ')}'`);
      return stdout.trim();
    } catch (error) {
      console.error('Error getting property:', error);
      return null;
    }
  }

  async setProperty(element: UIElement, property: string, value: any): Promise<void> {
    try {
      const appName = this.getAppNameFromElement(element);
      const script = `
        tell application "System Events"
          tell process "${appName}"
            set ${property} of ${this.getElementPath(element)} to ${JSON.stringify(value)}
          end tell
        end tell
      `;
      
      await execAsync(`osascript -e '${script.replace(/\n/g, ' ')}'`);
    } catch (error) {
      console.error('Error setting property:', error);
      throw error;
    }
  }

  /**
   * Helper: Create a UIElement for an application
   */
  private async createApplicationElement(appName: string): Promise<UIElement> {
    try {
      // Get windows for this application
      const script = `tell application "System Events" to get name of every window of process "${appName}"`;
      
      const { stdout } = await execAsync(`osascript -e '${script}'`);
      const windowNames = stdout.trim() ? stdout.trim().split(', ') : [];
      
      const children: UIElement[] = [];
      for (const windowName of windowNames) {
        if (windowName) {
          children.push(await this.createWindowElement(appName, windowName));
        }
      }
      
      return {
        id: `app-${appName}`,
        role: 'application',
        title: appName,
        enabled: true,
        focused: false,
        children,
        nativeHandle: { appName }
      };
    } catch (error) {
      console.error('Error creating application element:', error);
      return {
        id: `app-${appName}`,
        role: 'application',
        title: appName,
        enabled: true,
        focused: false,
        children: [],
        nativeHandle: { appName }
      };
    }
  }

  /**
   * Helper: Create a UIElement for a window
   */
  private async createWindowElement(appName: string, windowName: string): Promise<UIElement> {
    // For now, create basic window element
    // In production, this should recursively fetch UI hierarchy
    return {
      id: `window-${appName}-${windowName}`,
      role: 'window',
      title: windowName,
      enabled: true,
      focused: false,
      children: [],
      nativeHandle: { appName, windowName }
    };
  }

  /**
   * Helper: Get app name from element hierarchy
   */
  private getAppNameFromElement(element: UIElement): string {
    if (element.nativeHandle?.appName) {
      return element.nativeHandle.appName;
    }
    if (element.parent) {
      return this.getAppNameFromElement(element.parent);
    }
    throw new Error('Cannot determine application name from element');
  }

  /**
   * Helper: Get AppleScript path to element
   */
  private getElementPath(element: UIElement): string {
    // Simplified - in production, build full accessibility path
    if (element.role === 'window') {
      return `window "${element.title}"`;
    }
    return `UI element "${element.title}"`;
  }
}
