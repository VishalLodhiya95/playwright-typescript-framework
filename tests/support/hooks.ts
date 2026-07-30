import { Before, After, BeforeAll, AfterAll, Status, setDefaultTimeout } from '@cucumber/cucumber';
import * as path from 'path';
import { CustomWorld } from './world';
import { AppConfig } from '../../src/config/app.config';
import { EmailHelper, TestSummary } from '../../src/reporters/email.helper';

/**
 * Cucumber Hooks - equivalent to ApplicationHooks.cs
 */

setDefaultTimeout(60 * 1000);

const runSummary: TestSummary = {
  total: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  passRate: '0',
};

const failedScreenshots: string[] = [];

BeforeAll(async function () {
  runSummary.total = 0;
  runSummary.passed = 0;
  runSummary.failed = 0;
  runSummary.skipped = 0;
  failedScreenshots.length = 0;

  console.log('\n🚀 ========================================');
  console.log('🚀 BDD TEST EXECUTION STARTED');
  console.log('🚀 ========================================');
  console.log(`📅 Start Time: ${new Date().toISOString()}`);
  console.log(`🌍 Environment: ${process.env.ENVIRONMENT || AppConfig.getEnvironment()}`);
  console.log('🚀 ========================================\n');
});

AfterAll(async function () {
  const total = runSummary.passed + runSummary.failed + runSummary.skipped;
  runSummary.total = total;
  runSummary.passRate = total > 0 ? ((runSummary.passed / total) * 100).toFixed(1) : '0';

  console.log('\n🏁 ========================================');
  console.log('🏁 BDD TEST EXECUTION COMPLETED');
  console.log('🏁 ========================================');
  console.log(`📅 End Time: ${new Date().toISOString()}`);
  console.log(
    `📊 Results: ${runSummary.passed} passed, ${runSummary.failed} failed, ${runSummary.skipped} skipped`
  );
  console.log('🏁 ========================================\n');

  const htmlReportPath = path.join(process.cwd(), 'reports', 'cucumber-report.html');
  const testRunId = `TestRun_${new Date().toISOString().replace(/[:.]/g, '-')}`;

  // Small delay so Cucumber formatters can finish writing report files
  await new Promise((resolve) => setTimeout(resolve, 1000));

  await EmailHelper.sendTestResultsEmail(
    htmlReportPath,
    testRunId,
    failedScreenshots,
    runSummary
  );
});

Before(async function (this: CustomWorld, scenario) {
  console.log(`\n▶️ Starting Scenario: ${scenario.pickle.name}`);

  const browserName = process.env.BROWSER || AppConfig.getBrowser() || 'chromium';
  await this.init(browserName);

  this.storeData('scenarioName', scenario.pickle.name);
  this.storeData('scenarioTags', scenario.pickle.tags.map((t) => t.name));
});

After(async function (this: CustomWorld, scenario) {
  const scenarioName = scenario.pickle.name;
  const status = scenario.result?.status;

  if (status === Status.FAILED) {
    runSummary.failed++;
    console.log(`❌ Scenario Failed: ${scenarioName}`);

    try {
      const safeName = scenarioName.replace(/[^a-zA-Z0-9]/g, '_');
      const { buffer, filePath } = await this.takeScreenshot(safeName);
      this.attach(buffer, 'image/png');
      failedScreenshots.push(filePath);
      console.log('📸 Screenshot captured');
    } catch {
      console.log('⚠️ Could not capture screenshot');
    }
  } else if (status === Status.PASSED) {
    runSummary.passed++;
    console.log(`✅ Scenario Passed: ${scenarioName}`);
  } else {
    runSummary.skipped++;
    console.log(`⏭️ Scenario ${status}: ${scenarioName}`);
  }

  await this.cleanup();
});

Before({ tags: '@login' }, async function (this: CustomWorld) {
  console.log('🔐 Login scenario - preparing authentication...');
});

Before({ tags: '@smoke' }, async function (this: CustomWorld) {
  console.log('💨 Smoke test scenario');
});

Before({ tags: '@regression' }, async function (this: CustomWorld) {
  console.log('🔄 Regression test scenario');
});
