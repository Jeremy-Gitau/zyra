/**
 * Unit tests for ZyraClient
 */

import { initialize, ZyraClient } from '../src/index';

describe('ZyraClient', () => {
  let client: ZyraClient;

  beforeAll(async () => {
    await initialize();
    client = new ZyraClient();
  });

  test('should get applications', async () => {
    const apps = await client.getApplications();
    expect(Array.isArray(apps)).toBe(true);
    expect(apps.length).toBeGreaterThan(0);
  }, 10000);

  test('should find Finder', async () => {
    const finder = await client.getApplication('Finder');
    expect(finder).not.toBeNull();
    expect(finder?.title).toBe('Finder');
  }, 10000);

  test('should get focused application', async () => {
    const focusedApp = await client.getFocusedApplication();
    expect(focusedApp).not.toBeNull();
  }, 10000);

  test('should find elements with criteria', async () => {
    const finder = await client.getApplication('Finder');
    if (finder) {
      const windows = await client.findElements(finder, { role: 'window' });
      expect(Array.isArray(windows)).toBe(true);
      // All results should be windows
      windows.forEach(win => {
        expect(win.role).toBe('window');
      });
    }
  }, 10000);

  test('should find single element', async () => {
    const finder = await client.getApplication('Finder');
    if (finder && finder.children.length > 0) {
      const window = await client.findElement(finder, { role: 'window' });
      expect(window).not.toBeNull();
      expect(window?.role).toBe('window');
    }
  }, 10000);
});
