import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright browser defaults.
 * Tests are executed via Cucumber (features + step definitions), not Playwright Test specs.
 * This config is used for codegen and as a reference for browser settings in hooks/world.
 */
export default defineConfig({
  timeout: 60 * 1000,

  expect: {
    timeout: 10 * 1000,
  },

  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    viewport: { width: 1920, height: 1080 },
    ignoreHTTPSErrors: true,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  outputDir: 'reports/test-artifacts',
});
