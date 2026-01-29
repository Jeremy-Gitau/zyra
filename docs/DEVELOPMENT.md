# Zyra Development Guide

## Project Structure

```
zyra/
├── src/
│   ├── index.ts              # Main entry point & initialization
│   ├── types.ts              # TypeScript interfaces & types
│   ├── client.ts             # High-level API (ZyraClient)
│   └── platforms/
│       ├── macos.ts          # macOS implementation (AppleScript bridge)
│       ├── windows.ts        # Windows UI Automation (stub)
│       └── linux.ts          # Linux AT-SPI (stub)
├── examples/
│   ├── finder-test.ts        # Basic connectivity test
│   ├── advanced-finder-test.ts   # Detailed inspection
│   └── finder-automation-demo.ts  # Interactive automation
├── tests/
│   ├── macos.test.ts         # Platform bridge tests
│   └── client.test.ts        # Client API tests
└── docs/                     # Documentation
```

## Architecture

### Layer 1: Platform Bridges

Each OS has a `PlatformBridge` implementation that talks to native APIs:

- **macOS:** Uses AppleScript to interact with System Events
- **Windows:** Will use UI Automation API (planned)
- **Linux:** Will use AT-SPI (planned)

### Layer 2: Core Client

`ZyraClient` provides a high-level, platform-agnostic API:

```typescript
const client = new ZyraClient();
const apps = await client.getApplications();
const finder = await client.getApplication('Finder');
const buttons = await client.findElements(finder, { role: 'button' });
await client.click(buttons[0]);
```

### Layer 3: Applications

Your automation scripts and tests use the client API.

## Development Workflow

### 1. Setup

```bash
npm install
npm run build
```

### 2. Grant Accessibility Permissions

See [ACCESSIBILITY_SETUP.md](../ACCESSIBILITY_SETUP.md)

### 3. Run Tests

```bash
# Unit tests
npm test

# Manual Finder tests
npm run test:finder
npm run test:finder:advanced
npm run demo:finder
```

### 4. Development Mode

```bash
# Watch mode for TypeScript
npm run dev

# In another terminal
npm run test:watch
```

## Adding New Features

### Adding a New Action

1. **Define types** in [src/types.ts](../src/types.ts):

```typescript
export interface NewActionOptions extends ActionOptions {
  customParam?: string;
}
```

2. **Add to PlatformBridge** interface:

```typescript
export interface PlatformBridge {
  // ... existing methods
  newAction(element: UIElement, options?: NewActionOptions): Promise<void>;
}
```

3. **Implement in macOS bridge** [src/platforms/macos.ts](../src/platforms/macos.ts):

```typescript
async newAction(element: UIElement, options?: NewActionOptions): Promise<void> {
  // Implementation using AppleScript
}
```

4. **Add to client** [src/client.ts](../src/client.ts):

```typescript
async newAction(element: UIElement, options?: NewActionOptions): Promise<void> {
  return getBridge().newAction(element, options);
}
```

5. **Write tests** in [tests/](../tests/):

```typescript
test('should perform new action', async () => {
  const element = // ... get element
  await client.newAction(element);
  // assertions
});
```

### Adding a New Platform

1. Create `src/platforms/yourplatform.ts`
2. Implement `PlatformBridge` interface
3. Update `src/index.ts` to load your bridge
4. Write platform-specific tests

## Testing Strategy

### Unit Tests (Jest)

Located in `tests/`. Run with:
```bash
npm test
```

Tests verify:
- Bridge initialization
- Application enumeration
- Element discovery
- API contracts

### Integration Tests (Manual)

Located in `examples/`. Run with:
```bash
npm run test:finder
npm run test:finder:advanced
npm run demo:finder
```

Tests verify:
- Real app interaction
- End-to-end workflows
- User scenarios

### What to Test

✅ **Do test:**
- API contracts (types, interfaces)
- Element search logic
- Error handling
- Cross-platform abstractions

❌ **Don't unit test:**
- AppleScript syntax (use integration tests)
- OS-specific behavior (hard to mock)

## Common Issues

### "osascript is not allowed assistive access"

Grant accessibility permissions. See [ACCESSIBILITY_SETUP.md](../ACCESSIBILITY_SETUP.md).

### AppleScript Syntax Errors

- Keep scripts simple
- Don't use complex multi-line scripts
- Use parentheses: `(every process whose background only is false)`

### Tests Timeout

- Increase timeout: `test('...', async () => { ... }, 10000)`
- Check if Finder is running
- Verify accessibility permissions

### Can't Find Elements

- Print the UI tree: `client.printTree(element)`
- Use `maxDepth` to control search depth
- Check element roles and titles

## Best Practices

### 1. Error Handling

Always handle platform-specific errors:

```typescript
try {
  const result = await execAsync('osascript ...');
  return parseResult(result);
} catch (error) {
  console.error('Error:', error);
  return fallbackValue;
}
```

### 2. Async Operations

Use async/await consistently:

```typescript
async function myAutomation() {
  await initialize();
  const client = new ZyraClient();
  const app = await client.getApplication('MyApp');
  // ...
}
```

### 3. Element Search

Start broad, then narrow:

```typescript
// Get the app
const app = await client.getApplication('MyApp');

// Get a window
const window = await client.findElement(app, { role: 'window' });

// Find button in that window
const button = await client.findElement(window, {
  role: 'button',
  title: 'Submit'
});
```

### 4. Delays

Use delays for UI to stabilize:

```typescript
await client.click(button, { delayAfter: 500 });
await sleep(1000); // Wait for dialog
const dialog = await client.findElement(...);
```

## Next Steps

1. **Improve macOS Bridge:**
   - Native bindings (node-ffi or N-API)
   - Full UI hierarchy traversal
   - More action types

2. **Windows Support:**
   - UI Automation API
   - COM interop
   - Test with Explorer

3. **Linux Support:**
   - AT-SPI bindings
   - Test with Nautilus

4. **Advanced Features:**
   - Screen recording
   - Visual diffing
   - AI element detection
   - Parallel execution

## Resources

- [macOS Accessibility API](https://developer.apple.com/documentation/applicationservices/accessibility)
- [Windows UI Automation](https://docs.microsoft.com/en-us/windows/win32/winauto/entry-uiauto-win32)
- [AT-SPI Documentation](https://www.freedesktop.org/wiki/Accessibility/AT-SPI2/)
