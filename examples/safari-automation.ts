/**
 * Example 1: Safari Automation - Open and Navigate
 */

import { initialize, ZyraClient } from '../src';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function automateSafari() {
  console.log('🌐 Safari Automation Example\n');
  
  try {
    await initialize();
    const client = new ZyraClient();
    
    // Step 1: Launch Safari if not running
    console.log('Step 1: Launching Safari...');
    await execAsync('open -a Safari');
    await sleep(2000);
    console.log('✅ Safari launched\n');
    
    // Step 2: Connect to Safari
    console.log('Step 2: Connecting to Safari...');
    const safari = await client.getApplication('Safari');
    
    if (!safari) {
      console.error('❌ Could not connect to Safari');
      return;
    }
    
    console.log(`✅ Connected to Safari (${safari.children.length} windows)\n`);
    
    // Step 3: Open a new window using AppleScript
    console.log('Step 3: Opening new window...');
    await execAsync('osascript -e \'tell application "Safari" to make new document\'');
    await sleep(1000);
    console.log('✅ New window opened\n');
    
    // Step 4: Navigate to URL
    console.log('Step 4: Navigating to example.com...');
    await execAsync('osascript -e \'tell application "Safari" to set URL of front document to "https://example.com"\'');
    await sleep(2000);
    console.log('✅ Navigated\n');
    
    // Step 5: Check updated state
    const safariUpdated = await client.getApplication('Safari');
    if (safariUpdated) {
      console.log(`Step 5: Safari now has ${safariUpdated.children.length} windows`);
      safariUpdated.children.forEach((window, i) => {
        console.log(`  ${i + 1}. ${window.title || '(Loading...)'}`);
      });
    }
    
    console.log('\n✅ Safari automation completed!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

if (require.main === module) {
  automateSafari();
}

export { automateSafari };
