/**
 * Main entry point for Zyra
 */

import { Platform, PlatformBridge } from './types';
import { MacOSBridge, WindowsBridge, LinuxBridge } from './platforms';
import { logger, LogLevel } from './logger';

let bridge: PlatformBridge | null = null;

/**
 * Initialize Zyra with the appropriate platform bridge
 */
export async function initialize(): Promise<void> {
  const platform = process.platform as Platform;
  logger.info(`Initializing Zyra for platform: ${platform}`);
  
  switch (platform) {
    case 'darwin':
      bridge = new MacOSBridge();
      logger.debug('Using MacOSBridge');
      break;
    case 'win32':
      bridge = new WindowsBridge();
      logger.debug('Using WindowsBridge');
      break;
    case 'linux':
      bridge = new LinuxBridge();
      logger.debug('Using LinuxBridge');
      break;
    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}

/**
 * Get the current platform bridge
 */
export function getBridge(): PlatformBridge {
  if (!bridge) {
    throw new Error('Zyra not initialized. Call initialize() first.');
  }
  return bridge;
}

// Re-export types
export * from './types';
export * from './client';
export { logger, LogLevel } from './logger';
export * from './retry';
