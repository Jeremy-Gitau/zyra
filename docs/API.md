# Zyra API Reference

## Initialization

### `initialize()`

Initializes Zyra with the appropriate platform bridge.

```typescript
import { initialize } from 'zyra';

await initialize();
```

**Returns:** `Promise<void>`

**Throws:** Error if platform is unsupported

---

## ZyraClient

Main client for interacting with UI elements.

### Constructor

```typescript
import { ZyraClient } from 'zyra';

const client = new ZyraClient();
```

### Methods

#### `getApplications()`

Get all running applications.

```typescript
const apps = await client.getApplications();
```

**Returns:** `Promise<UIElement[]>`

**Example:**
```typescript
const apps = await client.getApplications();
console.log(`Found ${apps.length} applications`);
apps.forEach(app => console.log(app.title));
```

---

#### `getApplication(identifier)`

Get a specific application by name or bundle ID.

```typescript
const finder = await client.getApplication('Finder');
```

**Parameters:**
- `identifier: string` - Application name or bundle ID

**Returns:** `Promise<UIElement | null>`

**Example:**
```typescript
const finder = await client.getApplication('Finder');
if (finder) {
  console.log(`Finder has ${finder.children.length} windows`);
}
```

---

#### `getFocusedApplication()`

Get the currently focused application.

```typescript
const focused = await client.getFocusedApplication();
```

**Returns:** `Promise<UIElement | null>`

---

#### `findElements(root, criteria)`

Find elements matching criteria within a root element.

```typescript
const buttons = await client.findElements(window, {
  role: 'button',
  title: 'OK'
});
```

**Parameters:**
- `root: UIElement` - Root element to search within
- `criteria: SearchCriteria` - Search criteria

**Returns:** `Promise<UIElement[]>`

**Example:**
```typescript
const buttons = await client.findElements(app, {
  role: 'button',
  maxDepth: 5
});

const submitButton = await client.findElements(window, {
  role: 'button',
  title: 'Submit',
  partial: true
});
```

---

#### `findElement(root, criteria)`

Find the first element matching criteria.

```typescript
const button = await client.findElement(window, {
  role: 'button',
  title: 'OK'
});
```

**Parameters:**
- `root: UIElement` - Root element to search within
- `criteria: SearchCriteria` - Search criteria

**Returns:** `Promise<UIElement | null>`

---

#### `getElementAtPoint(point)`

Get element at screen coordinates.

```typescript
const element = await client.getElementAtPoint({ x: 100, y: 200 });
```

**Parameters:**
- `point: Point` - Screen coordinates

**Returns:** `Promise<UIElement | null>`

**Note:** Not yet implemented for macOS

---

#### `click(element, options?)`

Click an element.

```typescript
await client.click(button, {
  button: 'left',
  clickCount: 1,
  delayAfter: 500
});
```

**Parameters:**
- `element: UIElement` - Element to click
- `options?: ClickOptions` - Click options

**ClickOptions:**
```typescript
{
  button?: 'left' | 'right' | 'middle';
  clickCount?: number;
  modifiers?: ('shift' | 'control' | 'alt' | 'meta')[];
  delayBefore?: number;
  delayAfter?: number;
  verify?: boolean;
  timeout?: number;
}
```

---

#### `type(element, text, options?)`

Type text into an element.

```typescript
await client.type(textField, 'Hello World', {
  interval: 50,
  clear: true,
  delayAfter: 200
});
```

**Parameters:**
- `element: UIElement` - Element to type into
- `text: string` - Text to type
- `options?: TypeOptions` - Type options

**TypeOptions:**
```typescript
{
  interval?: number;
  clear?: boolean;
  delayBefore?: number;
  delayAfter?: number;
  verify?: boolean;
  timeout?: number;
}
```

---

#### `focus(element)`

Set focus to an element.

```typescript
await client.focus(textField);
```

**Parameters:**
- `element: UIElement` - Element to focus

**Returns:** `Promise<void>`

---

#### `waitForElement(root, criteria, timeout?)`

Wait for an element to appear.

```typescript
const dialog = await client.waitForElement(app, {
  role: 'dialog',
  title: 'Save As'
}, 5000);
```

**Parameters:**
- `root: UIElement` - Root element to search within
- `criteria: SearchCriteria` - Search criteria
- `timeout?: number` - Timeout in milliseconds (default: 5000)

**Returns:** `Promise<UIElement | null>`

---

#### `printTree(element, depth?)`

Print element tree for debugging.

```typescript
client.printTree(finder);
```

**Parameters:**
- `element: UIElement` - Root element
- `depth?: number` - Starting depth (default: 0)

**Output:**
```
application "Finder"
  window "Documents"
    button "Back"
    button "Forward"
  window "Desktop"
```

---

## Types

### UIElement

Represents a UI element.

```typescript
interface UIElement {
  id: string;
  role: string;
  title?: string;
  value?: string;
  description?: string;
  bounds?: Rect;
  enabled: boolean;
  focused: boolean;
  parent?: UIElement;
  children: UIElement[];
  nativeHandle?: any;
}
```

**Properties:**
- `id` - Unique identifier
- `role` - Element type (application, window, button, etc.)
- `title` - Accessible name
- `value` - Current value (for inputs)
- `description` - Description text
- `bounds` - Position and size
- `enabled` - Whether element is enabled
- `focused` - Whether element is focused
- `parent` - Parent element
- `children` - Child elements
- `nativeHandle` - Platform-specific handle

---

### SearchCriteria

Criteria for finding elements.

```typescript
interface SearchCriteria {
  role?: string;
  title?: string | RegExp;
  value?: string | RegExp;
  maxDepth?: number;
  partial?: boolean;
}
```

**Properties:**
- `role` - Element role to match
- `title` - Title to match (string or regex)
- `value` - Value to match (string or regex)
- `maxDepth` - Maximum search depth (default: 10)
- `partial` - Whether to match partial strings (default: false)

**Examples:**
```typescript
// Exact match
{ role: 'button', title: 'OK' }

// Partial match
{ role: 'button', title: 'OK', partial: true }

// Regex match
{ role: 'button', title: /^OK|Cancel$/ }

// Deep search
{ role: 'textfield', maxDepth: 20 }
```

---

### Point

Screen coordinates.

```typescript
interface Point {
  x: number;
  y: number;
}
```

---

### Rect

Position and size.

```typescript
interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

---

## Platform Bridge

Low-level interface for platform implementations.

```typescript
interface PlatformBridge {
  getPlatform(): Platform;
  getApplications(): Promise<UIElement[]>;
  getApplication(identifier: string): Promise<UIElement | null>;
  getFocusedApplication(): Promise<UIElement | null>;
  findElements(root: UIElement, criteria: SearchCriteria): Promise<UIElement[]>;
  getElementAtPoint(point: Point): Promise<UIElement | null>;
  click(element: UIElement, options?: ClickOptions): Promise<void>;
  type(element: UIElement, text: string, options?: TypeOptions): Promise<void>;
  focus(element: UIElement): Promise<void>;
  getProperty(element: UIElement, property: string): Promise<any>;
  setProperty(element: UIElement, property: string, value: any): Promise<void>;
}
```

**Note:** Most users should use `ZyraClient` instead of `PlatformBridge` directly.

---

## Examples

### Basic Usage

```typescript
import { initialize, ZyraClient } from 'zyra';

async function main() {
  await initialize();
  const client = new ZyraClient();
  
  // Get Finder
  const finder = await client.getApplication('Finder');
  
  // List windows
  console.log(`Finder has ${finder.children.length} windows`);
  
  // Find a button
  const button = await client.findElement(finder, {
    role: 'button',
    title: 'New Folder'
  });
  
  if (button) {
    await client.click(button);
  }
}

main();
```

### Advanced Search

```typescript
// Find all buttons
const buttons = await client.findElements(app, {
  role: 'button'
});

// Find buttons with "Save" in title
const saveButtons = await client.findElements(app, {
  role: 'button',
  title: 'Save',
  partial: true
});

// Find using regex
const actionButtons = await client.findElements(app, {
  role: 'button',
  title: /Save|Cancel|OK/
});
```

### Wait for Elements

```typescript
// Click button
await client.click(openButton);

// Wait for dialog
const dialog = await client.waitForElement(app, {
  role: 'dialog'
}, 5000);

if (dialog) {
  // Interact with dialog
  const textField = await client.findElement(dialog, {
    role: 'textfield'
  });
  
  if (textField) {
    await client.type(textField, 'filename.txt');
  }
}
```

### Error Handling

```typescript
try {
  await initialize();
  const client = new ZyraClient();
  
  const app = await client.getApplication('MyApp');
  if (!app) {
    console.error('Application not found');
    return;
  }
  
  const button = await client.findElement(app, {
    role: 'button',
    title: 'Start'
  });
  
  if (!button) {
    console.error('Button not found');
    return;
  }
  
  await client.click(button);
  
} catch (error) {
  console.error('Automation failed:', error);
}
```
