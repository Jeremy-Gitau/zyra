# Zyra Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Your Application                         │
│                  (Test Scripts / Automation)                 │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      ZyraClient                              │
│              (High-level API / Entry Point)                  │
│                                                              │
│  • getApplications()                                         │
│  • getApplication(name)                                      │
│  • findElements(criteria)                                    │
│  • click() / type() / focus()                                │
│  • waitForElement()                                          │
│  • printTree()                                               │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  Platform Abstraction                        │
│                  (PlatformBridge Interface)                  │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
    ┌────────┐      ┌────────┐      ┌────────┐
    │ macOS  │      │Windows │      │ Linux  │
    │ Bridge │      │ Bridge │      │ Bridge │
    └────┬───┘      └────┬───┘      └────┬───┘
         │               │               │
         ▼               ▼               ▼
  ┌──────────┐    ┌──────────┐    ┌──────────┐
  │  macOS   │    │ Windows  │    │  Linux   │
  │Accessibility│ │    UI    │    │  AT-SPI  │
  │    API   │    │Automation│    │          │
  └──────────┘    └──────────┘    └──────────┘
```

## Layer Details

### Layer 1: Your Application
- Test scripts
- Automation workflows
- Custom tooling

**Example:**
```typescript
const client = new ZyraClient();
const finder = await client.getApplication('Finder');
await client.click(button);
```

### Layer 2: ZyraClient (High-level API)
- User-friendly methods
- Error handling
- Utility functions
- Platform-agnostic interface

**Responsibilities:**
- Simplified API surface
- Common patterns (waitForElement)
- Debug utilities (printTree)
- Type safety

### Layer 3: Platform Abstraction
- `PlatformBridge` interface
- Defines contract for all platforms
- Ensures consistent behavior

**Interface:**
```typescript
interface PlatformBridge {
  getApplications(): Promise<UIElement[]>
  findElements(root, criteria): Promise<UIElement[]>
  click(element): Promise<void>
  // ... more methods
}
```

### Layer 4: Platform Implementations

#### macOS Bridge (Current - AppleScript)
```
MacOSBridge
    │
    ├─→ AppleScript
    │   └─→ System Events
    │       └─→ Accessibility API
    │
    └─→ (Future: Native Bindings)
        └─→ node-ffi / N-API
            └─→ Direct Accessibility API
```

**Current Implementation:**
- Uses AppleScript via `child_process.exec`
- Calls System Events
- ~1-2s per operation

**Future Implementation:**
- Native bindings (node-ffi or N-API)
- Direct API access
- <100ms per operation

#### Windows Bridge (Planned)
```
WindowsBridge
    │
    └─→ COM Interop
        └─→ UI Automation API
            ├─→ UIA3 (modern)
            └─→ MSAA (legacy)
```

#### Linux Bridge (Planned)
```
LinuxBridge
    │
    └─→ D-Bus
        └─→ AT-SPI
            ├─→ AT-SPI2 (modern)
            └─→ AT-SPI (legacy)
```

## Data Flow

### Example: Finding and Clicking a Button

```
1. User Code
   │
   └─→ client.click(button)

2. ZyraClient
   │
   ├─→ Validate element
   ├─→ Apply default options
   └─→ getBridge().click(button, options)

3. PlatformBridge
   │
   └─→ [macOS] MacOSBridge.click()

4. macOS Implementation
   │
   ├─→ Extract app name from element
   ├─→ Build AppleScript command
   ├─→ Execute: osascript -e '...'
   └─→ Wait for completion

5. macOS System
   │
   ├─→ System Events
   ├─→ Accessibility API
   └─→ Perform click on UI element

6. Return
   │
   └─→ Success/Error back through layers
```

## Type System

```
Core Types (types.ts)
    │
    ├─→ UIElement
    │   ├─→ id: string
    │   ├─→ role: string
    │   ├─→ title?: string
    │   ├─→ children: UIElement[]
    │   └─→ nativeHandle?: any
    │
    ├─→ SearchCriteria
    │   ├─→ role?: string
    │   ├─→ title?: string | RegExp
    │   ├─→ maxDepth?: number
    │   └─→ partial?: boolean
    │
    ├─→ ActionOptions
    │   ├─→ ClickOptions
    │   ├─→ TypeOptions
    │   └─→ ...more
    │
    └─→ PlatformBridge
        └─→ Interface for all platforms
```

## Module Dependencies

```
index.ts
    │
    ├─→ types.ts          (Type definitions)
    ├─→ client.ts         (ZyraClient)
    └─→ platforms/
        ├─→ macos.ts      (MacOSBridge)
        ├─→ windows.ts    (WindowsBridge)
        └─→ linux.ts      (LinuxBridge)

client.ts
    │
    ├─→ types.ts          (Imports types)
    └─→ index.ts          (Gets bridge via getBridge())

platforms/macos.ts
    │
    ├─→ types.ts          (Implements PlatformBridge)
    ├─→ child_process     (For AppleScript)
    └─→ util              (For promisify)
```

## Initialization Flow

```
1. User calls: await initialize()
   │
   └─→ Detect platform (process.platform)
       │
       ├─→ darwin  → import MacOSBridge
       ├─→ win32   → import WindowsBridge
       └─→ linux   → import LinuxBridge
       │
       └─→ Create bridge instance
           │
           └─→ Store in module-level variable

2. User creates: new ZyraClient()
   │
   └─→ Client ready to use
       │
       └─→ Each method calls getBridge()
           │
           └─→ Returns stored bridge instance
```

## Element Tree Structure

```
Application (Finder)
    │
    ├─→ Window ("Documents")
    │   │
    │   ├─→ Toolbar
    │   │   │
    │   │   ├─→ Button ("Back")
    │   │   ├─→ Button ("Forward")
    │   │   └─→ TextField ("Search")
    │   │
    │   ├─→ Sidebar
    │   │   │
    │   │   ├─→ Row ("Desktop")
    │   │   ├─→ Row ("Documents")
    │   │   └─→ Row ("Downloads")
    │   │
    │   └─→ Content Area
    │       │
    │       ├─→ Table
    │       │   ├─→ Row ("file1.txt")
    │       │   ├─→ Row ("file2.txt")
    │       │   └─→ Row ("folder")
    │       │
    │       └─→ ScrollBar
    │
    └─→ Window ("Desktop")
        └─→ ...
```

## Search Algorithm

```
findElements(root, criteria):
    │
    ├─→ Initialize results array
    │
    ├─→ Define recursive search function:
    │   │
    │   ├─→ Check depth limit
    │   │
    │   ├─→ Match element against criteria:
    │   │   ├─→ Role matches?
    │   │   ├─→ Title matches? (exact/partial/regex)
    │   │   └─→ Value matches?
    │   │
    │   ├─→ If matches, add to results
    │   │
    │   └─→ Recurse into children
    │
    └─→ Return results
```

## Error Handling Strategy

```
User Code
    │
    ├─→ Try operation
    │
    └─→ Catch errors
        │
        ├─→ Accessibility denied
        │   └─→ Show setup instructions
        │
        ├─→ Element not found
        │   └─→ Return null
        │
        ├─→ Timeout
        │   └─→ Return null / throw
        │
        └─→ Unknown error
            └─→ Log & re-throw
```

## Performance Considerations

### Current (AppleScript)
- **Application enum**: ~1-2s
- **Window discovery**: ~0.5-1s per app
- **Element search**: ~0.5s per level
- **Action execution**: ~0.5-1s

### Target (Native Bindings)
- **Application enum**: ~50-100ms
- **Window discovery**: ~10-50ms per app
- **Element search**: ~5-20ms per level
- **Action execution**: ~10-50ms

### Optimization Strategies
1. Cache element trees
2. Batch operations
3. Parallel searches
4. Smart refresh (only when needed)
5. Native bindings

## Testing Architecture

```
Test Layer 1: Unit Tests (Jest)
    │
    ├─→ tests/macos.test.ts
    │   └─→ Test MacOSBridge methods
    │
    └─→ tests/client.test.ts
        └─→ Test ZyraClient API

Test Layer 2: Integration Tests
    │
    ├─→ examples/finder-test.ts
    │   └─→ Basic connectivity
    │
    ├─→ examples/advanced-finder-test.ts
    │   └─→ Detailed inspection
    │
    └─→ examples/comprehensive-demo.ts
        └─→ Full capability demo

Test Layer 3: Manual Testing
    │
    └─→ Real application automation
        ├─→ Finder
        ├─→ Safari
        └─→ Custom apps
```

## Future Architecture Enhancements

### 1. Plugin System
```
PluginManager
    │
    ├─→ Custom Actions
    ├─→ Custom Matchers
    ├─→ Custom Reporters
    └─→ Custom Bridges
```

### 2. Recording & Replay
```
Recorder
    │
    ├─→ Capture user actions
    ├─→ Generate script
    └─→ Replay with verification
```

### 3. AI Integration
```
AI Layer
    │
    ├─→ Computer Vision (element detection)
    ├─→ NLP (natural language tests)
    └─→ Self-healing (adapt to UI changes)
```

### 4. Distributed Testing
```
Coordinator
    │
    ├─→ Test Queue
    ├─→ Worker Pool
    │   ├─→ macOS Worker
    │   ├─→ Windows Worker
    │   └─→ Linux Worker
    └─→ Results Aggregator
```

---

**Current Status:** Layer 1-4 implemented for macOS  
**Next Steps:** Native bindings, Windows/Linux support  
**Architecture:** Stable and ready for expansion
