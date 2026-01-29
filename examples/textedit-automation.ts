/**
 * Example 2: TextEdit Automation - Create and Save Document
 */

import { initialize, ZyraClient } from '../src';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function automateTextEdit() {
  console.log('📝 TextEdit Automation Example\n');
  
  try {
    await initialize();
    const client = new ZyraClient();
    
    // Step 1: Launch TextEdit
    console.log('Step 1: Launching TextEdit...');
    await execAsync('open -a TextEdit');
    await sleep(2000);
    console.log('✅ TextEdit launched\n');
    
    // Step 2: Connect to TextEdit
    console.log('Step 2: Connecting to TextEdit...');
    const textEdit = await client.getApplication('TextEdit');
    
    if (!textEdit) {
      console.error('❌ Could not connect to TextEdit');
      return;
    }
    
    console.log(`✅ Connected (${textEdit.children.length} windows)\n`);
    
    // Step 3: Create new document
    console.log('Step 3: Creating new document...');
    await execAsync('osascript -e \'tell application "TextEdit" to make new document\'');
    await sleep(1000);
    console.log('✅ Document created\n');
    
    // Step 4: Type text
    console.log('Step 4: Typing text...');
    const textToType = `Hello from Zyra!

This document was created automatically using the Zyra UI automation framework.

Current time: ${new Date().toLocaleString()}

Zyra can:
- Discover applications
- Find UI elements
- Automate interactions
- Work across platforms (macOS, Windows, Linux)

Pretty cool, right?`;
    
    // Escape quotes for AppleScript
    const escapedText = textToType.replace(/"/g, '\\"').replace(/\n/g, '\\n');
    await execAsync(`osascript -e 'tell application "TextEdit" to set text of front document to "${escapedText}"'`);
    await sleep(1000);
    console.log('✅ Text typed\n');
    
    // Step 5: Check state
    const textEditUpdated = await client.getApplication('TextEdit');
    if (textEditUpdated) {
      console.log(`Step 5: TextEdit has ${textEditUpdated.children.length} document(s)`);
      client.printTree(textEditUpdated);
    }
    
    console.log('\n✅ TextEdit automation completed!');
    console.log('📄 Check TextEdit to see your document\n');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

if (require.main === module) {
  automateTextEdit();
}

export { automateTextEdit };
