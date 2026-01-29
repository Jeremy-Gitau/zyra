/**
 * High-level client API for Zyra
 */

import { getBridge } from './index';
import { UIElement, SearchCriteria, ClickOptions, TypeOptions, Point } from './types';
import { logger } from './logger';
import { retry, measurePerformance, withTimeout, ElementNotFoundError, TimeoutError } from './retry';

export class ZyraClient {
  /**
   * Get all running applications
   */
  async getApplications(): Promise<UIElement[]> {
    return measurePerformance(
      () => getBridge().getApplications(),
      'getApplications'
    );
  }

  /**
   * Get application by name or bundle ID
   */
  async getApplication(identifier: string): Promise<UIElement | null> {
    logger.debug(`Getting application: ${identifier}`);
    return measurePerformance(
      () => retry(
        () => getBridge().getApplication(identifier),
        `getApplication(${identifier})`,
        { maxAttempts: 2 }
      ),
      `getApplication(${identifier})`
    );
  }

  /**
   * Get the currently focused application
   */
  async getFocusedApplication(): Promise<UIElement | null> {
    return measurePerformance(
      () => getBridge().getFocusedApplication(),
      'getFocusedApplication'
    );
  }

  /**
   * Find elements matching criteria
   */
  async findElements(root: UIElement, criteria: SearchCriteria): Promise<UIElement[]> {
    const criteriaStr = JSON.stringify(criteria);
    logger.debug(`Finding elements with criteria: ${criteriaStr}`);
    return measurePerformance(
      () => getBridge().findElements(root, criteria),
      'findElements'
    );
  }

  /**
   * Find a single element matching criteria
   */
  async findElement(root: UIElement, criteria: SearchCriteria): Promise<UIElement | null> {
    const elements = await this.findElements(root, criteria);
    return elements[0] || null;
  }

  /**
   * Get element at screen coordinates
   */
  async getElementAtPoint(point: Point): Promise<UIElement | null> {
    logger.debug(`Getting element at point: (${point.x}, ${point.y})`);
    return measurePerformance(
      () => getBridge().getElementAtPoint(point),
      'getElementAtPoint'
    );
  }

  /**
   * Click an element with retry
   */
  async click(element: UIElement, options?: ClickOptions): Promise<void> {
    logger.action('click', element.title || element.id);
    return measurePerformance(
      () => retry(
        () => getBridge().click(element, options),
        `click(${element.title || element.id})`,
        { maxAttempts: 3, delayMs: 300 }
      ),
      'click'
    );
  }

  /**
   * Type text into an element with retry
   */
  async type(element: UIElement, text: string, options?: TypeOptions): Promise<void> {
    logger.action('type', `${element.title || element.id} <- "${text.substring(0, 20)}${text.length > 20 ? '...' : ''}"`);
    return measurePerformance(
      () => retry(
        () => getBridge().type(element, text, options),
        `type into ${element.title || element.id}`,
        { maxAttempts: 3, delayMs: 300 }
      ),
      'type'
    );
  }

  /**
   * Focus an element with retry
   */
  async focus(element: UIElement): Promise<void> {
    logger.action('focus', element.title || element.id);
    return measurePerformance(
      () => retry(
        () => getBridge().focus(element),
        `focus(${element.title || element.id})`,
        { maxAttempts: 3, delayMs: 300 }
      ),
      'focus'
    );
  }

  /**
   * Wait for an element to appear
   */
  async waitForElement(
    root: UIElement,
    criteria: SearchCriteria,
    timeout: number = 5000
  ): Promise<UIElement | null> {
    const criteriaStr = JSON.stringify(criteria);
    logger.debug(`Waiting for element: ${criteriaStr}`);
    
    try {
      return await withTimeout(
        this._pollForElement(root, criteria, timeout),
        timeout,
        `waitForElement(${criteriaStr})`
      );
    } catch (error) {
      if (error instanceof TimeoutError) {
        logger.warn(`Element not found within ${timeout}ms: ${criteriaStr}`);
        return null;
      }
      throw error;
    }
  }

  private async _pollForElement(
    root: UIElement,
    criteria: SearchCriteria,
    timeout: number
  ): Promise<UIElement | null> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      const element = await this.findElement(root, criteria);
      if (element) {
        logger.info(`Element found after ${Date.now() - startTime}ms`);
        return element;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    return null;
  }

  /**
   * Print element tree for debugging
   */
  printTree(element: UIElement, depth: number = 0): void {
    const indent = '  '.repeat(depth);
    console.log(
      `${indent}${element.role} ${element.title ? `"${element.title}"` : ''} ${
        element.value ? `[${element.value}]` : ''
      }`
    );
    
    for (const child of element.children) {
      this.printTree(child, depth + 1);
    }
  }
}
