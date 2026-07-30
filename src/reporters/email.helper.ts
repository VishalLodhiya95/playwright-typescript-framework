import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';
import { AppConfig } from '../config/app.config';

export interface TestSummary {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  passRate: string;
}

/**
 * Email Helper
 * Equivalent to EmailHelper.cs - Sends test results via email
 */
export class EmailHelper {
  /**
   * Send test results email with HTML report + failed screenshots
   */
  static async sendTestResultsEmail(
    htmlReportPath: string,
    testRunId: string,
    failedScreenshots: string[] = [],
    summary?: TestSummary
  ): Promise<void> {
    const emailConfig = AppConfig.getEmailConfig();

    if (!emailConfig.enabled) {
      console.log('📧 Email sending is disabled (EMAIL_ENABLED=false)');
      return;
    }

    if (!emailConfig.recipients.length) {
      console.log('📧 Email sending skipped: no RECIPIENTS configured in .env');
      return;
    }

    const resolvedSummary = summary ?? EmailHelper.readSummaryFromCucumberJson();

    const transporter = nodemailer.createTransport({
      host: emailConfig.smtpServer,
      port: emailConfig.port,
      secure: emailConfig.port === 465,
      auth: {
        user: emailConfig.senderEmail,
        pass: emailConfig.senderPassword,
      },
    });

    const attachments: { filename: string; path: string }[] = [];

    if (fs.existsSync(htmlReportPath)) {
      attachments.push({
        filename: 'TestReport.html',
        path: htmlReportPath,
      });
    }

    const jsonReportPath = path.join(process.cwd(), 'reports', 'cucumber-report.json');
    if (fs.existsSync(jsonReportPath)) {
      attachments.push({
        filename: 'cucumber-report.json',
        path: jsonReportPath,
      });
    }

    for (const screenshot of failedScreenshots.slice(0, 5)) {
      if (fs.existsSync(screenshot)) {
        attachments.push({
          filename: path.basename(screenshot),
          path: screenshot,
        });
      }
    }

    const mailOptions = {
      from: `"${emailConfig.senderName}" <${emailConfig.senderEmail}>`,
      to: emailConfig.recipients.join(','),
      subject: `Hoffman Cabinets Test Results - ${AppConfig.getEnvironment()} - ${testRunId}`,
      html: EmailHelper.generateEmailBody(resolvedSummary, testRunId),
      attachments,
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log(`📧 Email sent to: ${emailConfig.recipients.join(', ')}`);
    } catch (error) {
      console.error(`❌ Failed to send email: ${error}`);
    }
  }

  /**
   * Parse Cucumber JSON report into a summary
   */
  static readSummaryFromCucumberJson(
    jsonPath = path.join(process.cwd(), 'reports', 'cucumber-report.json')
  ): TestSummary {
    const empty: TestSummary = { total: 0, passed: 0, failed: 0, skipped: 0, passRate: '0' };

    if (!fs.existsSync(jsonPath)) {
      return empty;
    }

    try {
      const features = JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as Array<{
        elements?: Array<{ type?: string; steps?: Array<{ result?: { status?: string } }> }>;
      }>;

      let passed = 0;
      let failed = 0;
      let skipped = 0;

      for (const feature of features) {
        for (const element of feature.elements || []) {
          if (element.type && element.type !== 'scenario') continue;

          const statuses = (element.steps || [])
            .map((s) => s.result?.status)
            .filter(Boolean) as string[];

          if (statuses.some((s) => s === 'failed')) {
            failed++;
          } else if (statuses.length > 0 && statuses.every((s) => s === 'passed')) {
            passed++;
          } else {
            skipped++;
          }
        }
      }

      const total = passed + failed + skipped;
      const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0';

      return { total, passed, failed, skipped, passRate };
    } catch {
      return empty;
    }
  }

  private static generateEmailBody(summary: TestSummary, testRunId: string): string {
    const statusColor = summary.failed > 0 ? '#f44336' : '#4caf50';
    const statusText = summary.failed > 0 ? 'FAILED' : 'PASSED';

    return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1f4e79; color: white; padding: 20px; border-radius: 8px; text-align: center; }
    .summary { background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .summary-grid { display: flex; justify-content: space-around; text-align: center; }
    .summary-item h3 { margin: 0; font-size: 2em; }
    .status-badge { display: inline-block; padding: 10px 20px; border-radius: 25px; font-weight: bold; color: white; }
    .footer { text-align: center; color: #666; font-size: 0.85em; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Hoffman Cabinets</h1>
      <h2>Test Automation Report</h2>
      <p>Environment: ${AppConfig.getEnvironment()}</p>
    </div>

    <div style="text-align: center; margin: 20px 0;">
      <span class="status-badge" style="background: ${statusColor};">${statusText}</span>
    </div>

    <div class="summary">
      <div class="summary-grid">
        <div class="summary-item"><h3>${summary.total}</h3><p>Total</p></div>
        <div class="summary-item" style="color: #4caf50;"><h3>${summary.passed}</h3><p>Passed</p></div>
        <div class="summary-item" style="color: #f44336;"><h3>${summary.failed}</h3><p>Failed</p></div>
        <div class="summary-item" style="color: #ff9800;"><h3>${summary.skipped}</h3><p>Skipped</p></div>
      </div>
      <hr style="margin: 15px 0;">
      <p style="text-align: center;"><strong>Pass Rate: ${summary.passRate}%</strong></p>
    </div>

    <p>HTML and JSON reports are attached when available.</p>

    <div class="footer">
      <p>Test Run ID: ${testRunId}</p>
      <p>Automated email from the Playwright BDD framework.</p>
    </div>
  </div>
</body>
</html>
    `;
  }
}
