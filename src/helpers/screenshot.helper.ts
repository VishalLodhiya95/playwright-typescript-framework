import { Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { TestConstants } from '../config/test.constants';

/**
 * Screenshot Helper
 * Equivalent to ScreenshotHelper.cs - Handles screenshot capture and management
 */
export class ScreenshotHelper {
  private readonly page: Page;
  private readonly screenshotsDir: string;

  constructor(page: Page) {
    this.page = page;
    this.screenshotsDir = path.join(process.cwd(), TestConstants.Paths.ScreenshotsFolder);
    this.ensureDirectoryExists();
  }

  private ensureDirectoryExists(): void {
    if (!fs.existsSync(this.screenshotsDir)) {
      fs.mkdirSync(this.screenshotsDir, { recursive: true });
    }
  }

  /**
   * Generate unique filename for screenshot
   */
  private generateFileName(testName: string): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const sanitizedName = testName.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
    return `${sanitizedName}_${timestamp}.png`;
  }

  /**
   * Capture screenshot with test name
   */
  async captureScreenshot(testName: string): Promise<string> {
    const fileName = this.generateFileName(testName);
    const filePath = path.join(this.screenshotsDir, fileName);

    await this.page.screenshot({
      path: filePath,
      fullPage: true,
    });

    console.log(`📸 Screenshot saved: ${filePath}`);
    return filePath;
  }

  /**
   * Capture screenshot of specific element
   */
  async captureElementScreenshot(selector: string, testName: string): Promise<string> {
    const fileName = this.generateFileName(`${testName}_element`);
    const filePath = path.join(this.screenshotsDir, fileName);

    const element = this.page.locator(selector);
    await element.screenshot({ path: filePath });

    console.log(`📸 Element screenshot saved: ${filePath}`);
    return filePath;
  }

  /**
   * Capture viewport screenshot (not full page)
   */
  async captureViewportScreenshot(testName: string): Promise<string> {
    const fileName = this.generateFileName(`${testName}_viewport`);
    const filePath = path.join(this.screenshotsDir, fileName);

    await this.page.screenshot({
      path: filePath,
      fullPage: false,
    });

    console.log(`📸 Viewport screenshot saved: ${filePath}`);
    return filePath;
  }

  /**
   * Capture screenshot with clip (specific region)
   */
  async captureRegionScreenshot(
    testName: string,
    region: { x: number; y: number; width: number; height: number }
  ): Promise<string> {
    const fileName = this.generateFileName(`${testName}_region`);
    const filePath = path.join(this.screenshotsDir, fileName);

    await this.page.screenshot({
      path: filePath,
      clip: region,
    });

    console.log(`📸 Region screenshot saved: ${filePath}`);
    return filePath;
  }

  /**
   * Get screenshot as base64 (for embedding in reports)
   */
  async getScreenshotBase64(): Promise<string> {
    const buffer = await this.page.screenshot({ fullPage: true });
    return buffer.toString('base64');
  }

  /**
   * Get screenshot as buffer
   */
  async getScreenshotBuffer(): Promise<Buffer> {
    return await this.page.screenshot({ fullPage: true });
  }

  /**
   * Delete old screenshots (cleanup)
   */
  static cleanupOldScreenshots(daysOld = 7): void {
    const screenshotsDir = path.join(process.cwd(), TestConstants.Paths.ScreenshotsFolder);
    
    if (!fs.existsSync(screenshotsDir)) return;

    const files = fs.readdirSync(screenshotsDir);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    files.forEach(file => {
      const filePath = path.join(screenshotsDir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.mtime < cutoffDate) {
        fs.unlinkSync(filePath);
        console.log(`🗑️ Deleted old screenshot: ${file}`);
      }
    });
  }

  /**
   * Get all screenshots from directory
   */
  static getAllScreenshots(): string[] {
    const screenshotsDir = path.join(process.cwd(), TestConstants.Paths.ScreenshotsFolder);
    
    if (!fs.existsSync(screenshotsDir)) return [];

    return fs.readdirSync(screenshotsDir)
      .filter(file => file.endsWith('.png'))
      .map(file => path.join(screenshotsDir, file));
  }
}

/**
 * Create ScreenshotHelper instance for a page
 */
export function createScreenshotHelper(page: Page): ScreenshotHelper {
  return new ScreenshotHelper(page);
}
