import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, chromium, firefox, webkit } from '@playwright/test';
import { LoginPage } from '../../src/pages/login.page';
import { JobCreation } from '../../src/pages/JobCreation.page';
import { AppConfig } from '../../src/config/app.config';

/**
 * Custom World - shared state between steps (like BaseSteps.cs)
 */
export class CustomWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  loginPage!: LoginPage;
  JobCreation!: JobCreation;
  testData: Record<string, any> = {};

  constructor(options: IWorldOptions) {
    super(options);
  }

  async init(browserName: string = 'chromium'): Promise<void> {
    const headless = AppConfig.isHeadless();
    const normalized = browserName.toLowerCase() === 'chrome' ? 'chromium' : browserName.toLowerCase();

    switch (normalized) {
      case 'firefox':
        this.browser = await firefox.launch({ headless, args: ['--start-maximized'] });
        break;
      case 'webkit':
        this.browser = await webkit.launch({ headless, args: ['--start-maximized'] });
        break;
      default:
        this.browser = await chromium.launch({ headless, args: ['--start-maximized'] });
    }

    this.context = await this.browser.newContext({
      viewport: { width: 1920, height: 1080 },
      ignoreHTTPSErrors: true,
    });
    this.page = await this.context.newPage();
    this.initPageObjects();
  }

  private initPageObjects(): void {
    this.loginPage = new LoginPage(this.page);
    this.JobCreation = new JobCreation(this.page);
  }

  async cleanup(): Promise<void> {
    if (this.page) await this.page.close();
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
  }

  async takeScreenshot(name: string): Promise<{ buffer: Buffer; filePath: string }> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filePath = `reports/screenshots/${name}_${timestamp}.png`;
    const buffer = await this.page.screenshot({ path: filePath, fullPage: true });
    return { buffer, filePath };
  }

  storeData(key: string, value: any): void {
    this.testData[key] = value;
  }

  getData(key: string): any {
    return this.testData[key];
  }
}

setWorldConstructor(CustomWorld);
