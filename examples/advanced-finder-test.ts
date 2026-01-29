/**
 * Advanced Finder test - test window interactions
 */

import { initialize, ZyraClient } from '../src/index';

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function advancedFinderTest() {
  console.log('🔬 Zyra Advanced Finder Test\n');
  
  try {
    // Initialize
    console.log('Initializing Zyra...');
    await initialize();
    console.log('✅ Initialized\n');
    
    const client = new ZyraClient();
    
    // Test 1: Get focused app
    console.log('Test 1: Get focused application');
    const focusedApp = await client.getFocusedApplication();
    if (focusedApp) {
      console.log(`✅ Focused: ${focusedApp.title}`);
    } else {
      console.log('❌ No focused application');
    }
    console.log();
    
    // Test 2: Connect to Finder
    console.log('Test 2: Connect to Finder');
    const finder = await client.getApplication('Finder');
    if (!finder) {
      console.log('❌ Finder not running');
      return;
    }
    console.log('✅ Connected to Finder');
    console.log(`   Windows: ${finder.children.length}`);
    console.log();
    
    // Test 3: List all windows
    if (finder.children.length > 0) {
      console.log('Test 3: Finder Windows');
      finder.children.forEach((window, i) => {
        console.log(`  ${i + 1}. "${window.title}"`);
      });
      console.log();
      
      // Test 4: Search for specific elements
      console.log('Test 4: Search for buttons in first window');
      const firstWindow = finder.children[0];
      const buttons = await client.findElements(firstWindow, { 
        role: 'button',
        maxDepth: 5
      });
      console.log(`✅ Found ${buttons.length} buttons`);
      buttons.slice(0, 5).forEach((btn, i) => {
        console.log(`  ${i + 1}. ${btn.title || '(no title)'}`);
      });
      console.log();
    } else {
      console.log('ℹ️  No Finder windows open. Opening one would allow more tests.');
      console.log();
    }
    
    // Test 5: Get all applications summary
    console.log('Test 5: Application Summary');
    const apps = await client.getApplications();
    console.log(`✅ ${apps.length} applications running:`);
    
    const appsWithWindows = apps.filter(app => app.children.length > 0);
    console.log(`   ${appsWithWindows.length} have visible windows`);
    
    const totalWindows = apps.reduce((sum, app) => sum + app.children.length, 0);
    console.log(`   ${totalWindows} total windows`);
    console.log();
    
    console.log('✅ All tests completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

advancedFinderTest();
