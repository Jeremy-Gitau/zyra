# Linux Support

## Overview

Zyra now supports Linux using **AT-SPI** (Assistive Technology Service Provider Interface) through Python bindings.

## Prerequisites

### Ubuntu/Debian
```bash
sudo apt install python3-pyatspi
```

### Fedora/RHEL
```bash
sudo dnf install python3-pyatspi
```

### Arch Linux
```bash
sudo pacman -S python-pyatspi
```

## How It Works

The Linux bridge uses Python with pyatspi2:
- `pyatspi.Registry` for desktop access
- Accessibility tree traversal
- Action/EditableText interfaces for interactions

## Example Usage

```typescript
import { initialize, ZyraClient } from 'zyra';

await initialize(); // Auto-detects Linux
const client = new ZyraClient();

// Get all applications
const apps = await client.getApplications();

// Connect to specific app
const nautilus = await client.getApplication('Files'); // Nautilus
const gedit = await client.getApplication('Text Editor');

// Find elements
const buttons = await client.findElements(nautilus, {
  role: 'button'
});
```

## Test Applications

Good apps to test with on Linux:
- **Files** (Nautilus) - File manager
- **Text Editor** (gedit) - Text editor
- **Terminal** - Terminal emulator
- **Firefox** - Web browser

## Desktop Environment Support

- ✅ **GNOME** - Full support
- ✅ **KDE Plasma** - Full support
- ✅ **XFCE** - Full support
- ⚠️ **Wayland** - May have limitations
- ✅ **X11** - Full support

## Permissions

AT-SPI is enabled by default on most modern Linux desktops. If not working:

```bash
# Check if AT-SPI is running
ps aux | grep at-spi

# Enable accessibility
gsettings set org.gnome.desktop.interface toolkit-accessibility true
```

## Known Limitations

1. **Python Dependency**: Requires Python 3 with pyatspi installed
2. **Performance**: Python bridge adds overhead (~200-500ms)
3. **Wayland**: Some compositors restrict AT-SPI access

## Future Improvements

- [ ] Native AT-SPI bindings via node-ffi
- [ ] Better element hierarchy traversal
- [ ] Support for more AT-SPI interfaces
- [ ] X11/Wayland detection and optimization

## Testing

Create a test file `test-linux.ts`:

```typescript
import { initialize, ZyraClient } from './src';

async function testLinux() {
  await initialize();
  const client = new ZyraClient();
  
  console.log('Linux applications:');
  const apps = await client.getApplications();
  apps.forEach(app => console.log(`- ${app.title}`));
  
  const focused = await client.getFocusedApplication();
  console.log(`\nFocused: ${focused?.title}`);
}

testLinux();
```

Run with:
```bash
npm run build
node dist/test-linux.js
```

## Troubleshooting

### "python3: command not found"
Install Python 3:
```bash
sudo apt install python3
```

### "No module named 'pyatspi'"
Install pyatspi:
```bash
sudo apt install python3-pyatspi
```

### "Cannot connect to accessibility bus"
Enable accessibility:
```bash
gsettings set org.gnome.desktop.interface toolkit-accessibility true
```

### Elements not found
Some apps don't properly expose accessibility:
- Try with GNOME apps (they usually have good support)
- Check with `accerciser` tool to see if elements are accessible
