import { Page, Locator } from '@playwright/test';
import { TestConstants } from '../config/test.constants';

/**
 * Wait Helper
 * Additional wait utilities beyond Playwright's built-in waits
 */
export class WaitHelper {
  private readonly page: Page;
  private readonly defaultTimeout: number;
  private readonly pollingInterval: number;

  constructor(page: Page) {
    this.page = page;
    this.defaultTimeout = TestConstants.Timeouts.DefaultElementWait;
    this.pollingInterval = TestConstants.Timeouts.PollingInterval;
  }

  /**
   * Wait for element to have specific text
   */
  async waitForElementText(locator: Locator, expectedText: string, timeout?: number): Promise<void> {
    const timeoutMs = timeout || this.defaultTimeout;
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const actualText = await locator.textContent();
      if (actualText?.includes(expectedText)) {
        return;
      }
      await this.page.waitForTimeout(this.pollingInterval);
    }

    throw new Error(`Element did not contain text "${expectedText}" within ${timeoutMs}ms`);
  }

  /**
   * Wait for element text to change
   */
  async waitForTextChange(locator: Locator, originalText: string, timeout?: number): Promise<void> {
    const timeoutMs = timeout || this.defaultTimeout;
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const currentText = await locator.textContent();
      if (currentText !== originalText) {
        return;
      }
      await this.page.waitForTimeout(this.pollingInterval);
    }

    throw new Error(`Element text did not change from "${originalText}" within ${timeoutMs}ms`);
  }

  /**
   * Wait for element count to be specific number
   */
  async waitForElementCount(locator: Locator, expectedCount: number, timeout?: number): Promise<void> {
    const timeoutMs = timeout || this.defaultTimeout;
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const count = await locator.count();
      if (count === expectedCount) {
        return;
      }
      await this.page.waitForTimeout(this.pollingInterval);
    }

    throw new Error(`Element count did not reach ${expectedCount} within ${timeoutMs}ms`);
  }

  /**
   * Wait for element attribute to have value
   */
  async waitForAttributeValue(
    locator: Locator,
    attribute: string,
    expectedValue: string,
    timeout?: number
  ): Promise<void> {
    const timeoutMs = timeout || this.defaultTimeout;
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const value = await locator.getAttribute(attribute);
      if (value === expectedValue) {
        return;
      }
      await this.page.waitForTimeout(this.pollingInterval);
    }

    throw new Error(
      `Element attribute "${attribute}" did not become "${expectedValue}" within ${timeoutMs}ms`
    );
  }

  /**
   * Wait for URL to match pattern
   */
  async waitForUrlPattern(pattern: RegExp, timeout?: number): Promise<void> {
    await this.page.waitForURL(pattern, {
      timeout: timeout || this.defaultTimeout,
    });
  }

  /**
   * Wait for URL to contain string
   */
  async waitForUrlContains(substring: string, timeout?: number): Promise<void> {
    const timeoutMs = timeout || this.defaultTimeout;
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      if (this.page.url().includes(substring)) {
        return;
      }
      await this.page.waitForTimeout(this.pollingInterval);
    }

    throw new Error(`URL did not contain "${substring}" within ${timeoutMs}ms`);
  }

  /**
   * Wait for network to be idle
   */
  async waitForNetworkIdle(timeout?: number): Promise<void> {
    await this.page.waitForLoadState('networkidle', {
      timeout: timeout || this.defaultTimeout,
    });
  }

  /**
   * Wait for DOM content loaded
   */
  async waitForDomContentLoaded(timeout?: number): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded', {
      timeout: timeout || this.defaultTimeout,
    });
  }

  /**
   * Wait for page load complete
   */
  async waitForPageLoad(timeout?: number): Promise<void> {
    await this.page.waitForLoadState('load', {
      timeout: timeout || this.defaultTimeout,
    });
  }

  /**
   * Wait for all loaders to disappear
   */
  async waitForLoadersToDisappear(timeout?: number): Promise<void> {
    const loaderSelectors = [
      '.k-loading-image',
      '.loading-image',
      '.spinner',
      '.loader',
      '[class*="loading"]',
    ];

    for (const selector of loaderSelectors) {
      const loader = this.page.locator(selector);
      const count = await loader.count();
      
      if (count > 0) {
        await loader.first().waitFor({
          state: 'hidden',
          timeout: timeout || this.defaultTimeout,
        });
      }
    }
  }

  /**
   * Wait for animation to complete
   */
  async waitForAnimation(duration?: number): Promise<void> {
    await this.page.waitForTimeout(duration || TestConstants.Timeouts.AnimationWait);
  }

  /**
   * Wait for toast/notification to appear and disappear
   */
  async waitForToastMessage(timeout?: number): Promise<string> {
    const toastSelector = '.toast-message, .notification, [class*="toast"]';
    const toast = this.page.locator(toastSelector);
    
    await toast.waitFor({
      state: 'visible',
      timeout: timeout || TestConstants.Timeouts.ToastMessageWait,
    });
    
    const message = await toast.textContent();
    
    await toast.waitFor({
      state: 'hidden',
      timeout: timeout || TestConstants.Timeouts.ToastMessageWait,
    });
    
    return message || '';
  }

  /**
   * Wait with custom condition
   */
  async waitForCondition(
    condition: () => Promise<boolean>,
    timeout?: number,
    message?: string
  ): Promise<void> {
    const timeoutMs = timeout || this.defaultTimeout;
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      if (await condition()) {
        return;
      }
      await this.page.waitForTimeout(this.pollingInterval);
    }

    throw new Error(message || `Condition was not met within ${timeoutMs}ms`);
  }

  /**
   * Wait for file download
   */
  async waitForDownload(action: () => Promise<void>): Promise<string> {
    const downloadPromise = this.page.waitForEvent('download');
    await action();
    const download = await downloadPromise;
    
    const suggestedFilename = download.suggestedFilename();
    const filePath = `downloads/${suggestedFilename}`;
    await download.saveAs(filePath);
    
    return filePath;
  }

  /**
   * Wait for new window/popup
   */
  async waitForPopup(action: () => Promise<void>): Promise<Page> {
    const popupPromise = this.page.waitForEvent('popup');
    await action();
    return await popupPromise;
  }

  /**
   * Wait for dialog (alert/confirm/prompt)
   */
  async waitForDialog(action: () => Promise<void>): Promise<string> {
    const dialogPromise = this.page.waitForEvent('dialog');
    await action();
    const dialog = await dialogPromise;
    const message = dialog.message();
    await dialog.accept();
    return message;
  }
}

/**
 * Create WaitHelper instance for a page
 */
export function createWaitHelper(page: Page): WaitHelper {
  return new WaitHelper(page);
}
