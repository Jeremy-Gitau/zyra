/**
 * Comprehensive Zyra Demo
 * 
 * This script demonstrates all current Zyra capabilities:
 * - Platform detection
 * - Application enumeration
 * - Window discovery
 * - Element searching
 * - UI tree inspection
 * - Error handling
 */

import { initialize, ZyraClient, Platform } from '../src/index';
import { getBridge } from '../src/index';

// Utilities
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function printSection(title: string) {
  console.log('\n' + '='.repeat(60));
  console.log(title);
  console.log('='.repeat(60) + '\n');
}

async function main() {
  console.log('🚀 Zyra Comprehensive Demo\n');
  console.log('This demo showcases all current Zyra capabilities.\n');
  
  try {
    // ========================================
    // Part 1: Initialization
    // ========================================
    printSection('Part 1: Initialization & Platform Detection');
    
    console.log('Initializing Zyra...');
    await initialize();
    const bridge = getBridge();
    const platform = bridge.getPlatform();
    console.log(`✅ Platform: ${platform}`);
    console.log(`✅ Bridge: ${bridge.constructor.name}`);
    
    const client = new ZyraClient();
    console.log('✅ Client created');
    
    // ========================================
    // Part 2: Application Discovery
    // ========================================
    printSection('Part 2: Application Discovery');
    
    console.log('Fetching all running applications...');
    const apps = await client.getApplications();
    console.log(`✅ Found ${apps.length} running applications\n`);
    
    // Group apps by window count
    const appsWithWindows = apps.filter(app => app.children.length > 0);
    const appsWithoutWindows = apps.filter(app => app.children.length === 0);
    
    console.log(`📊 Statistics:`);
    console.log(`   Total apps: ${apps.length}`);
    console.log(`   With windows: ${appsWithWindows.length}`);
    console.log(`   Without windows: ${appsWithoutWindows.length}`);
    
    console.log(`\n📱 Apps with windows:`);
    appsWithWindows.slice(0, 5).forEach(app => {
      console.log(`   ${app.title} (${app.children.length} window${app.children.length === 1 ? '' : 's'})`);
    });
    if (appsWithWindows.length > 5) {
      console.log(`   ... and ${appsWithWindows.length - 5} more`);
    }
    
    // ========================================
    // Part 3: Focus Detection
    // ========================================
    printSection('Part 3: Focus Detection');
    
    const focusedApp = await client.getFocusedApplication();
    if (focusedApp) {
      console.log(`👁️  Currently focused: ${focusedApp.title}`);
      console.log(`   Windows: ${focusedApp.children.length}`);
    } else {
      console.log('❌ Could not detect focused application');
    }
    
    // ========================================
    // Part 4: Finder Deep Dive
    // ========================================
    printSection('Part 4: Finder Deep Dive');
    
    console.log('Connecting to Finder...');
    const finder = await client.getApplication('Finder');
    
    if (!finder) {
      console.log('❌ Finder not running (this should never happen on macOS)');
    } else {
      console.log('✅ Connected to Finder');
      console.log(`   Application ID: ${finder.id}`);
      console.log(`   Role: ${finder.role}`);
      console.log(`   Enabled: ${finder.enabled}`);
      console.log(`   Windows: ${finder.children.length}`);
      
      if (finder.children.length > 0) {
        console.log('\n📂 Finder Windows:');
        finder.children.forEach((window, i) => {
          console.log(`   ${i + 1}. "${window.title || '(Untitled)'}"`);
          console.log(`      ID: ${window.id}`);
          console.log(`      Role: ${window.role}`);
        });
      } else {
        console.log('\nℹ️  No Finder windows currently open');
        console.log('   (Open a Finder window to see more details)');
      }
    }
    
    // ========================================
    // Part 5: Element Search
    // ========================================
    printSection('Part 5: Element Search');
    
    if (finder && finder.children.length > 0) {
      console.log('Searching for elements in Finder...\n');
      
      // Search for windows
      console.log('🔍 Search 1: All windows');
      const windows = await client.findElements(finder, {
        role: 'window'
      });
      console.log(`   Found ${windows.length} window(s)`);
      
      // Search for buttons
      console.log('\n🔍 Search 2: Buttons (depth: 5)');
      const buttons = await client.findElements(finder, {
        role: 'button',
        maxDepth: 5
      });
      console.log(`   Found ${buttons.length} button(s)`);
      if (buttons.length > 0) {
        buttons.slice(0, 3).forEach((btn, i) => {
          console.log(`     ${i + 1}. ${btn.title || '(no title)'}`);
        });
        if (buttons.length > 3) {
          console.log(`     ... and ${buttons.length - 3} more`);
        }
      }
      
      // Search with partial match
      console.log('\n🔍 Search 3: Elements with titles (partial match)');
      const namedElements = await client.findElements(finder, {
        title: '.*',
        maxDepth: 3
      });
      console.log(`   Found ${namedElements.length} named element(s)`);
      
    } else {
      console.log('⏭️  Skipping element search (no Finder windows)');
    }
    
    // ========================================
    // Part 6: UI Tree Visualization
    // ========================================
    printSection('Part 6: UI Tree Visualization');
    
    if (finder && finder.children.length > 0) {
      console.log('Finder UI Tree:\n');
      client.printTree(finder);
    } else {
      console.log('⏭️  Skipping tree visualization (no Finder windows)');
    }
    
    // ========================================
    // Part 7: Wait For Element Demo
    // ========================================
    printSection('Part 7: Wait For Element (Demo)');
    
    console.log('Testing waitForElement with immediate match...');
    if (finder) {
      const window = await client.waitForElement(finder, {
        role: 'window'
      }, 2000);
      
      if (window) {
        console.log(`✅ Found window immediately: "${window.title}"`);
      } else {
        console.log('ℹ️  No windows found (this is ok if no Finder windows open)');
      }
    }
    
    // ========================================
    // Part 8: Multiple Application Sampling
    // ========================================
    printSection('Part 8: Multiple Application Sampling');
    
    const sampleApps = ['Safari', 'Chrome', 'Terminal', 'TextEdit'];
    console.log('Checking for common applications...\n');
    
    for (const appName of sampleApps) {
      const app = await client.getApplication(appName);
      if (app) {
        console.log(`✅ ${appName}: ${app.children.length} window(s)`);
      } else {
        console.log(`⚪ ${appName}: Not running`);
      }
    }
    
    // ========================================
    // Summary
    // ========================================
    printSection('Summary');
    
    console.log('✅ Demo completed successfully!\n');
    console.log('Capabilities demonstrated:');
    console.log('  ✓ Platform detection and initialization');
    console.log('  ✓ Application enumeration');
    console.log('  ✓ Focus detection');
    console.log('  ✓ Window discovery');
    console.log('  ✓ Element searching with criteria');
    console.log('  ✓ UI tree visualization');
    console.log('  ✓ Wait for element with timeout');
    console.log('  ✓ Multiple application handling');
    console.log();
    console.log('📚 Next steps:');
    console.log('  - Open Finder windows to see more detailed results');
    console.log('  - Run: npm run test:finder:advanced');
    console.log('  - Run: npm run demo:finder');
    console.log('  - Check docs/GETTING_STARTED.md for tutorials');
    console.log('  - Check docs/API.md for API reference');
    console.log();
    
  } catch (error: any) {
    console.error('\n❌ Demo failed:', error.message);
    
    if (error.message?.includes('assistive access')) {
      console.error('\n⚠️  Accessibility permissions required!');
      console.error('   See ACCESSIBILITY_SETUP.md for setup instructions.');
    }
    
    process.exit(1);
  }
}

// Run the demo
if (require.main === module) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { main };
