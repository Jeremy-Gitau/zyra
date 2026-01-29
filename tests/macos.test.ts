/**
 * Unit tests for MacOSBridge
 */

import { MacOSBridge } from '../src/platforms/macos';

describe('MacOSBridge', () => {
  let bridge: MacOSBridge;

  beforeEach(() => {
    bridge = new MacOSBridge();
  });

  test('should return darwin as platform', () => {
    expect(bridge.getPlatform()).toBe('darwin');
  });

  test('should get applications', async () => {
    const apps = await bridge.getApplications();
    expect(Array.isArray(apps)).toBe(true);
    // Apps should have basic structure
    if (apps.length > 0) {
      expect(apps[0]).toHaveProperty('id');
      expect(apps[0]).toHaveProperty('role');
      expect(apps[0]).toHaveProperty('title');
      expect(apps[0].role).toBe('application');
    }
  }, 10000);

  test('should find Finder if running', async () => {
    const finder = await bridge.getApplication('Finder');
    // Finder should always be running on macOS
    expect(finder).not.toBeNull();
    if (finder) {
      expect(finder.title).toBe('Finder');
      expect(finder.role).toBe('application');
    }
  }, 10000);

  test('should return null for non-existent app', async () => {
    const app = await bridge.getApplication('NonExistentApp123456');
    expect(app).toBeNull();
  }, 10000);

  test('should get focused application', async () => {
    const focusedApp = await bridge.getFocusedApplication();
    expect(focusedApp).not.toBeNull();
    if (focusedApp) {
      expect(focusedApp.role).toBe('application');
      expect(focusedApp.title).toBeTruthy();
    }
  }, 10000);
});
