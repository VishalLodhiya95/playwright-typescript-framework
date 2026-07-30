import { Page, Locator, expect } from '@playwright/test';
import { TestConstants } from '../config/test.constants';

/**
 * Base Page Object
 * Shared helpers for all pages. Prefer Playwright's built-in auto-wait
 * (click/fill/expect) over custom waits and retries.
 */
export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** Prefer this only when your app shows a known loading overlay. */
  get loader(): Locator {
    return this.page.locator('.loader, .spinner, .loading');
  }

  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('load');
  }

  async navigateTo(path: string): Promise<void> {
    await this.page.goto(path, {
      waitUntil: 'load',
      timeout: TestConstants.Timeouts.DefaultPageLoad,
    });
  }

  async refreshPage(): Promise<void> {
    await this.page.reload({ waitUntil: 'load' });
  }

  getCurrentUrl(): string {
    return this.page.url();
  }

  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  async takeScreenshot(name: string): Promise<Buffer> {
    return await this.page.screenshot({
      path: `${TestConstants.Paths.ScreenshotsFolder}/${name}.png`,
      fullPage: true,
    });
  }

  async acceptDialog(): Promise<void> {
    this.page.once('dialog', (dialog) => dialog.accept());
  }

  async dismissDialog(): Promise<void> {
    this.page.once('dialog', (dialog) => dialog.dismiss());
  }

  async uploadFile(inputLocator: Locator, filePath: string): Promise<void> {
    await inputLocator.setInputFiles(filePath);
  }

  async assertElementIsVisible(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
  }

  async assertUrlContains(path: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(path));
  }
}
