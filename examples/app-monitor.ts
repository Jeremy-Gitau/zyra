/**
 * Example 3: System-wide Automation - Monitor All Apps
 */

import { initialize, ZyraClient } from '../src';

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function monitorApplications() {
  console.log('👀 Application Monitor\n');
  console.log('Watching all running applications...\n');
  console.log('Press Ctrl+C to stop\n');
  
  try {
    await initialize();
    const client = new ZyraClient();
    
    let previousAppCount = 0;
    let previousFocused: string | undefined = undefined;
    
    // Monitor loop
    while (true) {
      // Get current state
      const apps = await client.getApplications();
      const focused = await client.getFocusedApplication();
      
      // Check for changes
      if (apps.length !== previousAppCount) {
        console.log(`[${new Date().toLocaleTimeString()}] App count changed: ${previousAppCount} → ${apps.length}`);
        previousAppCount = apps.length;
        
        // List current apps
        console.log('  Currently running:');
        apps.forEach(app => {
          const windows = app.children.length > 0 ? ` (${app.children.length} windows)` : '';
          console.log(`    - ${app.title}${windows}`);
        });
        console.log();
      }
      
      if (focused && focused.title !== previousFocused) {
        console.log(`[${new Date().toLocaleTimeString()}] Focus changed: "${previousFocused || '(none)'}" → "${focused.title}"`);
        previousFocused = focused.title;
        
        // Show windows of focused app
        if (focused.children.length > 0) {
          console.log(`  Windows:`);
          focused.children.forEach((window, i) => {
            console.log(`    ${i + 1}. ${window.title || '(Untitled)'}`);
          });
        }
        console.log();
      }
      
      // Wait before next check
      await sleep(2000);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

if (require.main === module) {
  monitorApplications();
}

export { monitorApplications };
