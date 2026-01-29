/**
 * Interactive Finder automation demo
 * 
 * This demonstrates real UI automation capabilities:
 * - Opening new Finder windows
 * - Navigating folders
 * - Searching for files
 * - Creating folders
 */

import { initialize, ZyraClient } from '../src/index';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function finderAutomationDemo() {
  console.log('🎯 Zyra Interactive Finder Demo\n');
  console.log('This will perform real actions in Finder!');
  console.log('Make sure Finder is open before continuing.\n');
  
  try {
    // Initialize
    await initialize();
    const client = new ZyraClient();
    
    // Test 1: Open a new Finder window
    console.log('Step 1: Opening new Finder window...');
    await execAsync('osascript -e \'tell application "Finder" to make new Finder window\'');
    await sleep(1000);
    console.log('✅ Window opened\n');
    
    // Get Finder reference
    const finder = await client.getApplication('Finder');
    if (!finder) {
      console.log('❌ Could not connect to Finder');
      return;
    }
    
    console.log(`Step 2: Found ${finder.children.length} Finder windows`);
    if (finder.children.length > 0) {
      console.log('Windows:');
      finder.children.forEach((win, i) => {
        console.log(`  ${i + 1}. ${win.title || '(Untitled)'}`);
      });
    }
    console.log();
    
    // Test 2: Navigate to Desktop
    console.log('Step 3: Navigating to Desktop...');
    await execAsync('osascript -e \'tell application "Finder" to set target of front window to (path to desktop)\'');
    await sleep(1000);
    console.log('✅ Navigated to Desktop\n');
    
    // Get updated Finder state
    const finderUpdated = await client.getApplication('Finder');
    if (finderUpdated && finderUpdated.children.length > 0) {
      const desktopWindow = finderUpdated.children[0];
      console.log(`Desktop window: "${desktopWindow.title}"`);
    }
    console.log();
    
    // Test 3: Create a test folder
    console.log('Step 4: Creating test folder...');
    const testFolderName = `ZyraTest_${Date.now()}`;
    await execAsync(`osascript -e 'tell application "Finder" to make new folder at desktop with properties {name:"${testFolderName}"}'`);
    await sleep(500);
    console.log(`✅ Created folder: ${testFolderName}\n`);
    
    // Test 4: Search in Finder
    console.log('Step 5: Searching for "Zyra" in Finder...');
    await execAsync('osascript -e \'tell application "Finder" to activate\'');
    await execAsync('osascript -e \'tell application "System Events" to keystroke "f" using command down\'');
    await sleep(500);
    await execAsync(`osascript -e 'tell application "System Events" to keystroke "Zyra"'`);
    await sleep(1000);
    console.log('✅ Search initiated\n');
    
    // Test 5: List folder contents
    console.log('Step 6: Listing Desktop contents...');
    const { stdout } = await execAsync('ls -la ~/Desktop | head -10');
    console.log('Desktop files (first 10):');
    console.log(stdout);
    
    console.log('🎉 Demo completed!');
    console.log(`\n⚠️  Remember to delete the test folder: ${testFolderName}`);
    
  } catch (error: any) {
    if (error.message?.includes('assistive access')) {
      console.error('\n❌ Accessibility permissions required!');
      console.error('See ACCESSIBILITY_SETUP.md for instructions.\n');
    } else {
      console.error('❌ Error:', error);
    }
    process.exit(1);
  }
}

finderAutomationDemo();
