# Zyra

**Cross-platform UI automation framework using native accessibility APIs**

Zyra enables programmatic control of desktop applications through native OS accessibility interfaces. Test with **macOS Finder**, expand to Windows and Linux.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run comprehensive demo
npm run demo

# Run tests
npm test
```

### Available Commands

```bash
# Development
npm run build              # Build TypeScript
npm run dev                # Watch mode
npm run lint               # Lint code

# Testing
npm test                   # Run unit tests (10 tests)
npm run test:watch         # Watch mode for tests

# Examples & Demos
npm run demo               # Comprehensive capability demo
npm run test:finder        # Basic Finder connectivity test
npm run test:finder:advanced  # Detailed Finder inspection
npm run demo:finder        # Interactive Finder automation
```

## ⚠️ macOS Setup Required

Before running tests, you **must grant accessibility permissions**. See [ACCESSIBILITY_SETUP.md](ACCESSIBILITY_SETUP.md) for detailed instructions.

**TL;DR:** System Settings → Privacy & Security → Accessibility → Add your Terminal

## 📋 Features

### ✅ Fully Implemented

**macOS Support**
- Application discovery and enumeration
- Window detection and listing
- UI element tree traversal
- Element search with criteria (exact, partial, regex)
- Basic accessibility bridge via AppleScript

**Windows Support** 🆕
- UI Automation API via PowerShell
- Application and window enumeration
- Element discovery and interaction
- Click, type, and focus actions

**Linux Support** 🆕
- AT-SPI via Python bindings
- Application and window enumeration  
- Element discovery and interaction
- Click, type, and focus actions

**Cross-Platform**
- Automatic platform detection
- Unified API across all platforms
- Type-safe TypeScript interfaces

### 🚧 In Progress
- Advanced element interaction (click, type, focus)
- Deep UI hierarchy inspection
- Coordinate-based element detection
- Action verification and retry logic

### 📅 Planned
- Native bindings for better performance (all platforms)
- Deep UI hierarchy traversal
- Screen recording for tests
- Visual diffing
- AI-powered element detection
- Parallel test execution

## 🖥️ Platform Support

| Platform | Status | Bridge | Prerequisites |
|----------|--------|--------|---------------|
| **macOS** | ✅ Working | AppleScript → Accessibility API | Accessibility permissions |
| **Windows** | ✅ Working | PowerShell → UI Automation | PowerShell 5.0+ |
| **Linux** | ✅ Working | Python → AT-SPI | python3-pyatspi |

### Platform-Specific Docs
- [macOS Setup](ACCESSIBILITY_SETUP.md)
- [Windows Guide](docs/WINDOWS.md)
- [Linux Guide](docs/LINUX.md)

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm run test:watch

# Manual Finder tests
npm run test:finder          # Basic connectivity
npm run test:finder:advanced # Detailed inspection
npm run demo:finder          # Interactive automation
```

## 📖 Usage

```typescript
import { initialize, ZyraClient } from 'zyra';

// Initialize for your platform
await initialize();
const client = new ZyraClient();

// Get running applications
const apps = await client.getApplications();
console.log(`Found ${apps.length} apps`);

// Connect to specific app
const finder = await client.getApplication('Finder');
if (finder) {
  console.log(`Finder has ${finder.children.length} windows`);
  
  // Find elements
  const buttons = await client.findElements(finder, {
    role: 'button',
    title: 'New Folder'
  });
  
  // Interact with elements
  if (buttons.length > 0) {
    await client.click(buttons[0]);
  }
}
```

## 🏗️ Architecture

```
zyra/
├── src/
│   ├── index.ts           # Main entry point
│   ├── types.ts           # Core type definitions
│   ├── client.ts          # High-level API
│   └── platforms/
│       ├── macos.ts       # macOS implementation
│       ├── windows.ts     # Windows (placeholder)
│       └── linux.ts       # Linux (placeholder)
├── examples/              # Test scripts
├── tests/                 # Unit tests
└── docs/                  # Documentation
```

## 🎯 Current Status

**Platform:** macOS ✅  
**Test App:** Finder  
**Phase:** Foundation & Testing

We're building incrementally, testing each component with real macOS Finder interactions before expanding to other platforms.

## 🤝 Contributing

Zyra is in active development. Core functionality is being validated on macOS first to ensure the architecture is solid before porting to Windows and Linux.

## 📄 License

MIT
