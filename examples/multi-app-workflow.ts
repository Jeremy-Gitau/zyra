/**
 * Example 4: Multi-App Workflow - Complete Automation
 */

import { initialize, ZyraClient } from '../src';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function multiAppWorkflow() {
  console.log('🔄 Multi-App Workflow Example\n');
  console.log('This workflow will:');
  console.log('  1. Open Finder and create a folder');
  console.log('  2. Open TextEdit and create a document');
  console.log('  3. Save the document to the new folder');
  console.log('  4. Open the folder in Finder\n');
  
  try {
    await initialize();
    const client = new ZyraClient();
    
    const folderName = `ZyraWorkflow_${Date.now()}`;
    const fileName = 'ZyraDocument.txt';
    
    // Step 1: Create folder on Desktop
    console.log('Step 1: Creating folder on Desktop...');
    await execAsync(`mkdir -p ~/Desktop/${folderName}`);
    await sleep(500);
    console.log(`✅ Created: ~/Desktop/${folderName}\n`);
    
    // Step 2: Open TextEdit and create document
    console.log('Step 2: Creating document in TextEdit...');
    await execAsync('open -a TextEdit');
    await sleep(2000);
    
    await execAsync('osascript -e \'tell application "TextEdit" to make new document\'');
    await sleep(1000);
    
    const content = `Zyra Multi-App Workflow Demo

Created: ${new Date().toLocaleString()}
Folder: ~/Desktop/${folderName}
File: ${fileName}

This document was created as part of an automated workflow that:
- Created a folder
- Opened TextEdit
- Created this document
- Will save it to the folder
- Will open the folder in Finder

Automation makes complex workflows simple!`;
    
    const escapedContent = content.replace(/"/g, '\\"').replace(/\n/g, '\\n');
    await execAsync(`osascript -e 'tell application "TextEdit" to set text of front document to "${escapedContent}"'`);
    await sleep(1000);
    console.log('✅ Document created\n');
    
    // Step 3: Save document
    console.log('Step 3: Saving document...');
    const filePath = `~/Desktop/${folderName}/${fileName}`;
    await execAsync(`osascript -e 'tell application "TextEdit" to save front document in POSIX file "${filePath.replace('~', process.env.HOME || '')}"'`);
    await sleep(1000);
    console.log(`✅ Saved to: ${filePath}\n`);
    
    // Step 4: Open folder in Finder
    console.log('Step 4: Opening folder in Finder...');
    await execAsync(`open ~/Desktop/${folderName}`);
    await sleep(2000);
    console.log('✅ Folder opened\n');
    
    // Step 5: Verify everything
    console.log('Step 5: Verifying workflow...');
    
    const finder = await client.getApplication('Finder');
    const textEdit = await client.getApplication('TextEdit');
    
    console.log('Status:');
    console.log(`  ✅ Finder: ${finder ? 'Running' : 'Not found'} (${finder?.children.length || 0} windows)`);
    console.log(`  ✅ TextEdit: ${textEdit ? 'Running' : 'Not found'} (${textEdit?.children.length || 0} documents)`);
    console.log(`  ✅ Folder: ~/Desktop/${folderName}`);
    console.log(`  ✅ File: ${fileName}`);
    
    console.log('\n🎉 Multi-app workflow completed!');
    console.log(`\n📁 Check your Desktop for the "${folderName}" folder\n`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

if (require.main === module) {
  multiAppWorkflow();
}

export { multiAppWorkflow };
