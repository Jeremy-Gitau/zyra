/**
 * Linux AT-SPI Bridge
 * 
 * Uses AT-SPI (Assistive Technology Service Provider Interface) via Python/command-line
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

export class LinuxBridge implements PlatformBridge {
  getPlatform(): Platform {
    return 'linux';
  }

  async getApplications(): Promise<UIElement[]> {
    try {
      // Use Python with pyatspi2 to get applications
      const script = `
import pyatspi
desktop = pyatspi.Registry.getDesktop(0)
apps = []
for i in range(desktop.childCount):
    child = desktop.getChildAtIndex(i)
    if child and child.name:
        apps.append(child.name)
for app in apps:
    print(app)
      `;
      
      const { stdout } = await execAsync(`python3 -c "${script.replace(/\n/g, '; ')}"`);
      const appNames = stdout.trim().split('\n').filter(name => name);
      
      const apps: UIElement[] = [];
      for (const name of appNames) {
        apps.push(await this.createApplicationElement(name));
      }
      
      return apps;
    } catch (error) {
      console.error('Error getting applications:', error);
      console.error('Make sure python3-pyatspi is installed: sudo apt install python3-pyatspi');
      return [];
    }
  }

  async getApplication(identifier: string): Promise<UIElement | null> {
    try {
      const script = `
import pyatspi
desktop = pyatspi.Registry.getDesktop(0)
for i in range(desktop.childCount):
    child = desktop.getChildAtIndex(i)
    if child and child.name == "${identifier}":
        print(child.name)
        break
      `;
      
      const { stdout } = await execAsync(`python3 -c "${script.replace(/\n/g, '; ')}"`);
      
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
import pyatspi
desktop = pyatspi.Registry.getDesktop(0)
for i in range(desktop.childCount):
    child = desktop.getChildAtIndex(i)
    if child:
        try:
            state = child.getState()
            if state.contains(pyatspi.STATE_ACTIVE):
                print(child.name)
                break
        except:
            pass
      `;
      
      const { stdout } = await execAsync(`python3 -c "${script.replace(/\n/g, '; ')}"`);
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
import pyatspi
desktop = pyatspi.Registry.getDesktop(0)
component = desktop.queryComponent()
if component:
    accessible = component.getAccessibleAtPoint(${point.x}, ${point.y}, pyatspi.DESKTOP_COORDS)
    if accessible and accessible.name:
        print(accessible.name)
      `;
      
      const { stdout } = await execAsync(`python3 -c "${script.replace(/\n/g, '; ')}"`);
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
import pyatspi
desktop = pyatspi.Registry.getDesktop(0)
def find_element(accessible, name):
    if accessible.name == name:
        return accessible
    for i in range(accessible.childCount):
        child = accessible.getChildAtIndex(i)
        result = find_element(child, name)
        if result:
            return result
    return None

element = find_element(desktop, "${element.title}")
if element:
    action = element.queryAction()
    if action:
        action.doAction(0)
      `;
      
      await execAsync(`python3 -c "${script.replace(/\n/g, '; ')}"`);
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
import pyatspi
desktop = pyatspi.Registry.getDesktop(0)
def find_element(accessible, name):
    if accessible.name == name:
        return accessible
    for i in range(accessible.childCount):
        child = accessible.getChildAtIndex(i)
        result = find_element(child, name)
        if result:
            return result
    return None

element = find_element(desktop, "${element.title}")
if element:
    editable = element.queryEditableText()
    if editable:
        editable.setTextContents("${text.replace(/"/g, '\\"')}")
      `;
      
      await execAsync(`python3 -c "${script.replace(/\n/g, '; ')}"`);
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
import pyatspi
desktop = pyatspi.Registry.getDesktop(0)
def find_element(accessible, name):
    if accessible.name == name:
        return accessible
    for i in range(accessible.childCount):
        child = accessible.getChildAtIndex(i)
        result = find_element(child, name)
        if result:
            return result
    return None

element = find_element(desktop, "${element.title}")
if element:
    component = element.queryComponent()
    if component:
        component.grabFocus()
      `;
      
      await execAsync(`python3 -c "${script.replace(/\n/g, '; ')}"`);
    } catch (error) {
      console.error('Error focusing element:', error);
      throw error;
    }
  }

  async getProperty(element: UIElement, property: string): Promise<any> {
    console.warn('getProperty not fully implemented for Linux');
    return null;
  }

  async setProperty(element: UIElement, property: string, value: any): Promise<void> {
    console.warn('setProperty not fully implemented for Linux');
  }

  private async createApplicationElement(appName: string): Promise<UIElement> {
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
