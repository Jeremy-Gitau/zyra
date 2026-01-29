/**
 * Retry and error handling utilities
 */

import { logger } from './logger';

export interface RetryOptions {
  maxAttempts?: number;
  delayMs?: number;
  backoffMultiplier?: number;
  maxDelayMs?: number;
  shouldRetry?: (error: Error) => boolean;
}

const DEFAULT_RETRY_OPTIONS: Required<RetryOptions> = {
  maxAttempts: 3,
  delayMs: 500,
  backoffMultiplier: 2,
  maxDelayMs: 5000,
  shouldRetry: () => true
};

/**
 * Retry an async operation with exponential backoff
 */
export async function retry<T>(
  operation: () => Promise<T>,
  operationName: string,
  options: RetryOptions = {}
): Promise<T> {
  const opts = { ...DEFAULT_RETRY_OPTIONS, ...options };
  let lastError: Error;
  let currentDelay = opts.delayMs;

  for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
    try {
      logger.debug(`Attempting ${operationName} (attempt ${attempt}/${opts.maxAttempts})`);
      const result = await operation();
      
      if (attempt > 1) {
        logger.info(`${operationName} succeeded on attempt ${attempt}`);
      }
      
      return result;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      if (attempt === opts.maxAttempts || !opts.shouldRetry(lastError)) {
        logger.error(`${operationName} failed after ${attempt} attempts`, lastError);
        throw lastError;
      }

      logger.warn(`${operationName} failed on attempt ${attempt}, retrying in ${currentDelay}ms...`);
      await sleep(currentDelay);
      
      // Exponential backoff
      currentDelay = Math.min(currentDelay * opts.backoffMultiplier, opts.maxDelayMs);
    }
  }

  throw lastError!;
}

/**
 * Sleep for specified milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Timeout wrapper for promises
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  operationName: string
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => {
        reject(new TimeoutError(operationName, timeoutMs));
      }, timeoutMs);
    })
  ]);
}

/**
 * Performance measurement wrapper
 */
export async function measurePerformance<T>(
  operation: () => Promise<T>,
  operationName: string
): Promise<T> {
  const startTime = Date.now();
  try {
    const result = await operation();
    const duration = Date.now() - startTime;
    logger.performance(operationName, duration);
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    logger.performance(`${operationName} (failed)`, duration);
    throw error;
  }
}

/**
 * Element stability check - verify element exists and is accessible
 */
export async function ensureElementStable(
  checkFn: () => Promise<boolean>,
  timeoutMs: number = 2000,
  checkIntervalMs: number = 100
): Promise<void> {
  const startTime = Date.now();
  
  while (Date.now() - startTime < timeoutMs) {
    try {
      const isStable = await checkFn();
      if (isStable) {
        return;
      }
    } catch (error) {
      logger.debug('Element not yet stable, retrying...');
    }
    await sleep(checkIntervalMs);
  }
  
  throw new TimeoutError('Element stability check', timeoutMs);
}

/**
 * Common error types
 */
export class ElementNotFoundError extends Error {
  constructor(criteria: string) {
    super(`Element not found: ${criteria}`);
    this.name = 'ElementNotFoundError';
  }
}

export class ElementStaleError extends Error {
  constructor(elementId: string) {
    super(`Element is stale and no longer accessible: ${elementId}`);
    this.name = 'ElementStaleError';
  }
}

export class ActionFailedError extends Error {
  constructor(action: string, target: string, reason: string) {
    super(`Action '${action}' failed on '${target}': ${reason}`);
    this.name = 'ActionFailedError';
  }
}

export class TimeoutError extends Error {
  constructor(operation: string, timeoutMs: number) {
    super(`${operation} timed out after ${timeoutMs}ms`);
    this.name = 'TimeoutError';
  }
}
