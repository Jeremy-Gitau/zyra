/**
 * Test script for Finder automation
 * 
 * This script demonstrates basic Zyra functionality by:
 * 1. Connecting to the Finder app
 * 2. Listing its windows
 * 3. Printing the UI element tree
 */

import { initialize, ZyraClient } from '../src/index';

async function testFinder() {
  console.log('🚀 Zyra Finder Test\n');
  
  try {
    // Step 1: Initialize Zyra
    console.log('Step 1: Initializing Zyra...');
    await initialize();
    console.log('✅ Zyra initialized for macOS\n');
    
    // Step 2: Create client
    const client = new ZyraClient();
    
    // Step 3: Get all running applications
    console.log('Step 2: Getting running applications...');
    const apps = await client.getApplications();
    console.log(`✅ Found ${apps.length} running applications:`);
    apps.forEach(app => console.log(`  - ${app.title}`));
    console.log();
    
    // Step 4: Connect to Finder
    console.log('Step 3: Connecting to Finder...');
    const finder = await client.getApplication('Finder');
    
    if (!finder) {
      console.error('❌ Finder is not running. Please open Finder and try again.');
      return;
    }
    
    console.log('✅ Connected to Finder\n');
    
    // Step 5: Print Finder's UI tree
    console.log('Step 4: Finder UI Structure:');
    console.log('─'.repeat(50));
    client.printTree(finder);
    console.log('─'.repeat(50));
    console.log();
    
    // Step 6: List Finder windows
    if (finder.children.length === 0) {
      console.log('ℹ️  No Finder windows are currently open.');
      console.log('   Try opening a Finder window and run this test again.');
    } else {
      console.log(`✅ Found ${finder.children.length} Finder window(s):`);
      finder.children.forEach((window, i) => {
        console.log(`  ${i + 1}. ${window.title || '(Untitled)'}`);
      });
    }
    
    console.log('\n🎉 Test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

// Run the test
testFinder();
