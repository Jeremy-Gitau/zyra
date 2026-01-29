# Windows Support

## Overview

Zyra now supports Windows using the **UI Automation API** through PowerShell scripting.

## Prerequisites

- Windows 10/11
- PowerShell 5.0 or later (included by default)
- .NET Framework (included by default)

## How It Works

The Windows bridge uses PowerShell to interact with the UI Automation API:
- `UIAutomationClient` assembly for accessing UI elements
- Property conditions for finding elements
- Invoke/Value patterns for interactions

## Example Usage

```typescript
import { initialize, ZyraClient } from 'zyra';

await initialize(); // Auto-detects Windows
const client = new ZyraClient();

// Get all windows
const apps = await client.getApplications();

// Connect to specific app
const notepad = await client.getApplication('Notepad');
const explorer = await client.getApplication('File Explorer');

// Find elements
const buttons = await client.findElements(notepad, {
  role: 'button'
});
```

## Test Applications

Good apps to test with on Windows:
- **Notepad** - Simple text editor
- **File Explorer** - File manager
- **Calculator** - Built-in calculator
- **Settings** - System settings

## Permissions

Windows UI Automation doesn't require special permissions like macOS, but:
- Run as Administrator for system-level apps
- Some UWP apps may have restrictions

## Known Limitations

1. **Performance**: PowerShell execution adds overhead (~500ms-1s per operation)
2. **UWP Apps**: Modern Windows apps may have limited accessibility
3. **Finding Elements**: Currently searches by name only

## Future Improvements

- [ ] Native .NET bindings for better performance
- [ ] Support for control type detection
- [ ] Better element hierarchy traversal
- [ ] Mouse/keyboard automation via Windows Input Simulator

## Testing

Create a test file `test-windows.ts`:

```typescript
import { initialize, ZyraClient } from './src';

async function testWindows() {
  await initialize();
  const client = new ZyraClient();
  
  console.log('Windows applications:');
  const apps = await client.getApplications();
  apps.forEach(app => console.log(`- ${app.title}`));
  
  const focused = await client.getFocusedApplication();
  console.log(`\nFocused: ${focused?.title}`);
}

testWindows();
```

Run with:
```bash
npm run build
node dist/test-windows.js
```
