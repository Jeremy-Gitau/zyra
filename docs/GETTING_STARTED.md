# Getting Started with Zyra

This tutorial will walk you through setting up Zyra and creating your first automation script.

## Prerequisites

- macOS (Windows/Linux coming soon)
- Node.js 18 or higher
- Terminal access

## Step 1: Installation

Clone or set up the Zyra project:

```bash
cd /path/to/zyra
npm install
npm run build
```

## Step 2: Grant Accessibility Permissions

⚠️ **Critical Step:** Zyra needs accessibility permissions to interact with other applications.

1. Open **System Settings**
2. Go to **Privacy & Security** → **Accessibility**
3. Click the **+** button
4. Add your terminal application:
   - **Terminal** (if using built-in Terminal)
   - **iTerm2** (if using iTerm)
   - **Code** (if using VS Code integrated terminal)
5. **Restart your terminal**

See [ACCESSIBILITY_SETUP.md](../ACCESSIBILITY_SETUP.md) for detailed instructions.

## Step 3: Verify Setup

Run the basic test to verify everything works:

```bash
npm run test:finder
```

You should see:
```
🚀 Zyra Finder Test

Step 1: Initializing Zyra...
✅ Zyra initialized for macOS

Step 2: Getting running applications...
✅ Found X running applications:
  - Finder
  - Safari
  - ...

Step 3: Connecting to Finder...
✅ Connected to Finder

...
```

If you see errors about "assistive access", go back to Step 2.

## Step 4: Your First Automation Script

Create a new file `my-automation.ts`:

```typescript
import { initialize, ZyraClient } from './src/index';

async function main() {
  // Initialize Zyra
  await initialize();
  console.log('✅ Zyra initialized');
  
  // Create client
  const client = new ZyraClient();
  
  // Get Finder application
  const finder = await client.getApplication('Finder');
  if (!finder) {
    console.error('❌ Finder not running');
    return;
  }
  
  console.log(`✅ Found Finder with ${finder.children.length} windows`);
  
  // Print UI tree
  console.log('\n📋 Finder UI Tree:');
  client.printTree(finder);
  
  // Find all windows
  const windows = await client.findElements(finder, {
    role: 'window'
  });
  
  console.log(`\n✅ Found ${windows.length} Finder windows`);
}

main().catch(console.error);
```

Run it:

```bash
ts-node my-automation.ts
```

## Step 5: Interacting with Elements

Let's enhance the script to interact with Finder:

```typescript
import { initialize, ZyraClient } from './src/index';

async function main() {
  await initialize();
  const client = new ZyraClient();
  
  // Get Finder
  const finder = await client.getApplication('Finder');
  if (!finder) {
    console.error('Finder not running. Please open Finder.');
    return;
  }
  
  console.log(`Connected to Finder (${finder.children.length} windows)`);
  
  // If there are windows, explore the first one
  if (finder.children.length > 0) {
    const window = finder.children[0];
    console.log(`\nExploring: "${window.title}"\n`);
    
    // Find buttons in this window
    const buttons = await client.findElements(window, {
      role: 'button',
      maxDepth: 5
    });
    
    console.log(`Found ${buttons.length} buttons:`);
    buttons.forEach((btn, i) => {
      console.log(`  ${i + 1}. ${btn.title || '(no title)'}`);
    });
    
  } else {
    console.log('\nNo Finder windows open.');
    console.log('Try opening a Finder window and run this again!');
  }
}

main().catch(console.error);
```

## Step 6: Advanced Example - Creating a Folder

```typescript
import { initialize, ZyraClient } from './src/index';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function createTestFolder() {
  await initialize();
  const client = new ZyraClient();
  
  console.log('🚀 Creating test folder on Desktop...\n');
  
  // Make sure Finder is running
  const finder = await client.getApplication('Finder');
  if (!finder) {
    console.error('Finder not running');
    return;
  }
  
  // Create folder using AppleScript
  const folderName = `ZyraTest_${Date.now()}`;
  try {
    await execAsync(
      `osascript -e 'tell application "Finder" to make new folder at desktop with properties {name:"${folderName}"}'`
    );
    console.log(`✅ Created folder: ${folderName}`);
    
    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Verify it exists
    const { stdout } = await execAsync(`ls ~/Desktop | grep ${folderName}`);
    if (stdout.trim()) {
      console.log('✅ Folder verified on Desktop');
    }
    
  } catch (error) {
    console.error('❌ Failed to create folder:', error);
  }
}

createTestFolder();
```

Run it:
```bash
ts-node create-folder.ts
```

## Step 7: Exploring Other Applications

Try connecting to different apps:

```typescript
import { initialize, ZyraClient } from './src/index';

async function exploreApps() {
  await initialize();
  const client = new ZyraClient();
  
  // Get all applications
  const apps = await client.getApplications();
  
  console.log('📱 Running Applications:\n');
  
  for (const app of apps) {
    console.log(`${app.title}:`);
    console.log(`  Windows: ${app.children.length}`);
    
    // If it has windows, list them
    if (app.children.length > 0) {
      app.children.forEach((window, i) => {
        console.log(`    ${i + 1}. ${window.title || '(Untitled)'}`);
      });
    }
    console.log();
  }
  
  // Get focused app
  const focused = await client.getFocusedApplication();
  if (focused) {
    console.log(`👁️  Currently focused: ${focused.title}`);
  }
}

exploreApps();
```

## Common Patterns

### Pattern 1: Wait for Element

```typescript
// Click a button
await client.click(openButton);

// Wait for dialog to appear
const dialog = await client.waitForElement(app, {
  role: 'dialog',
  title: 'Open File'
}, 5000);

if (dialog) {
  // Interact with dialog
  const okButton = await client.findElement(dialog, {
    role: 'button',
    title: 'OK'
  });
  if (okButton) {
    await client.click(okButton);
  }
}
```

### Pattern 2: Search with Partial Match

```typescript
// Find any button with "Save" in the title
const saveButtons = await client.findElements(window, {
  role: 'button',
  title: 'Save',
  partial: true
});
```

### Pattern 3: Search with Regex

```typescript
// Find buttons matching pattern
const actionButtons = await client.findElements(window, {
  role: 'button',
  title: /^(OK|Cancel|Apply)$/
});
```

### Pattern 4: Debug UI Structure

```typescript
// Print the entire UI tree
const app = await client.getApplication('MyApp');
if (app) {
  console.log('UI Structure:');
  client.printTree(app);
}
```

## Next Steps

1. **Explore the examples:**
   - `npm run test:finder` - Basic test
   - `npm run test:finder:advanced` - Detailed inspection
   - `npm run demo:finder` - Interactive demo

2. **Read the documentation:**
   - [API Reference](./docs/API.md)
   - [Development Guide](./docs/DEVELOPMENT.md)

3. **Try automating your own applications:**
   - Safari, Chrome, TextEdit, etc.
   - Your own macOS apps

4. **Run the test suite:**
   ```bash
   npm test
   ```

## Troubleshooting

### "osascript is not allowed assistive access"

You need to grant accessibility permissions. See Step 2 above.

### "Application not found"

Make sure the application is running before connecting to it.

### "Element not found"

- Use `client.printTree()` to see the UI structure
- Try increasing `maxDepth` in search criteria
- Check if the element title matches exactly

### Tests timeout

- Increase timeout in test configuration
- Check accessibility permissions
- Make sure target app is running

## Tips

1. **Always initialize first:**
   ```typescript
   await initialize();
   ```

2. **Check for null:**
   ```typescript
   const app = await client.getApplication('MyApp');
   if (!app) {
     console.error('App not found');
     return;
   }
   ```

3. **Use delays for UI stability:**
   ```typescript
   await client.click(button, { delayAfter: 500 });
   ```

4. **Debug with printTree:**
   ```typescript
   client.printTree(element);
   ```

5. **Start broad, then narrow:**
   ```typescript
   const app = await client.getApplication('MyApp');
   const window = await client.findElement(app, { role: 'window' });
   const button = await client.findElement(window, { role: 'button' });
   ```

Happy automating! 🚀
