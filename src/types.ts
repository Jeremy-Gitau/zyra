/**
 * Core types for Zyra UI automation framework
 */

export type Platform = 'darwin' | 'win32' | 'linux';

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface UIElement {
  /** Unique identifier for this element */
  id: string;
  
  /** Element role/type (button, window, textfield, etc) */
  role: string;
  
  /** Element title or accessible name */
  title?: string;
  
  /** Element value (for inputs, etc) */
  value?: string;
  
  /** Element description */
  description?: string;
  
  /** Position and size of element */
  bounds?: Rect;
  
  /** Whether element is enabled */
  enabled: boolean;
  
  /** Whether element is focused */
  focused: boolean;
  
  /** Parent element reference */
  parent?: UIElement;
  
  /** Child elements */
  children: UIElement[];
  
  /** Platform-specific native handle */
  nativeHandle?: any;
}

export interface SearchCriteria {
  /** Element role to match */
  role?: string;
  
  /** Title to match (supports regex) */
  title?: string | RegExp;
  
  /** Value to match */
  value?: string | RegExp;
  
  /** Maximum depth to search */
  maxDepth?: number;
  
  /** Whether to match partial strings */
  partial?: boolean;
}

export interface ActionOptions {
  /** Delay before action (ms) */
  delayBefore?: number;
  
  /** Delay after action (ms) */
  delayAfter?: number;
  
  /** Whether to verify action success */
  verify?: boolean;
  
  /** Timeout for action (ms) */
  timeout?: number;
}

export interface ClickOptions extends ActionOptions {
  /** Which mouse button to use */
  button?: 'left' | 'right' | 'middle';
  
  /** Number of clicks */
  clickCount?: number;
  
  /** Modifier keys to hold */
  modifiers?: ('shift' | 'control' | 'alt' | 'meta')[];
}

export interface TypeOptions extends ActionOptions {
  /** Delay between keystrokes (ms) */
  interval?: number;
  
  /** Whether to clear existing text first */
  clear?: boolean;
}

/**
 * Platform bridge interface - must be implemented for each OS
 */
export interface PlatformBridge {
  /** Get current platform */
  getPlatform(): Platform;
  
  /** Get running applications */
  getApplications(): Promise<UIElement[]>;
  
  /** Get application by name or bundle ID */
  getApplication(identifier: string): Promise<UIElement | null>;
  
  /** Get focused application */
  getFocusedApplication(): Promise<UIElement | null>;
  
  /** Find elements matching criteria */
  findElements(root: UIElement, criteria: SearchCriteria): Promise<UIElement[]>;
  
  /** Get element at screen coordinates */
  getElementAtPoint(point: Point): Promise<UIElement | null>;
  
  /** Perform click action */
  click(element: UIElement, options?: ClickOptions): Promise<void>;
  
  /** Type text into element */
  type(element: UIElement, text: string, options?: TypeOptions): Promise<void>;
  
  /** Set focus to element */
  focus(element: UIElement): Promise<void>;
  
  /** Get element property value */
  getProperty(element: UIElement, property: string): Promise<any>;
  
  /** Set element property value */
  setProperty(element: UIElement, property: string, value: any): Promise<void>;
}
