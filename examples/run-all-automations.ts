/**
 * Automation Showcase - Run All Examples
 */

import { automateSafari } from './safari-automation';
import { automateTextEdit } from './textedit-automation';
import { multiAppWorkflow } from './multi-app-workflow';

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runAllAutomations() {
  console.log('🚀 Zyra Automation Showcase\n');
  console.log('Running all automation examples...\n');
  console.log('═'.repeat(60));
  
  try {
    // Example 1: Safari
    console.log('\n📍 Example 1: Safari Automation');
    console.log('─'.repeat(60));
    await automateSafari();
    await sleep(3000);
    
    // Example 2: TextEdit
    console.log('\n📍 Example 2: TextEdit Automation');
    console.log('─'.repeat(60));
    await automateTextEdit();
    await sleep(3000);
    
    // Example 3: Multi-App Workflow
    console.log('\n📍 Example 3: Multi-App Workflow');
    console.log('─'.repeat(60));
    await multiAppWorkflow();
    
    console.log('\n═'.repeat(60));
    console.log('🎉 All automations completed!\n');
    console.log('What just happened:');
    console.log('  ✓ Opened Safari and navigated to example.com');
    console.log('  ✓ Created a TextEdit document with automated text');
    console.log('  ✓ Created a folder, saved a file, and opened in Finder');
    console.log('\nCheck your:');
    console.log('  • Safari windows');
    console.log('  • TextEdit documents');
    console.log('  • Desktop for ZyraWorkflow folder\n');
    
  } catch (error) {
    console.error('❌ Error running automations:', error);
  }
}

if (require.main === module) {
  runAllAutomations();
}

export { runAllAutomations };
