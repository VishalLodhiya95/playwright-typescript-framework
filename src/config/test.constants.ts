import * as path from 'path';

/**
 * Test Constants
 * Centralized constants for the test framework
 * 
  */
export const TestConstants = {
  /**
   * Timeout values in milliseconds
   */
  Timeouts: {
    DefaultElementWait: 15000,
    DefaultPageLoad: 60000,
    ShortWait: 5000,
    MediumWait: 30000,
    LongWait: 120000,
    PollingInterval: 500,
    AnimationWait: 1000,
    ToastMessageWait: 3000,
    FileUploadWait: 30000,
  },

  /**
   * Project paths
   */
  Paths: {
    ProjectRoot: path.resolve(__dirname, '../..'),
    ReportsFolder: 'reports',
    ScreenshotsFolder: 'reports/screenshots',
    HtmlReportFolder: 'reports/html',
    TestDataFolder: 'test-data',
    DownloadsFolder: 'downloads',
  },

  /**
   * File names
   */
  FileNames: {
    TestPdfFile: 'TestFile.pdf',
    TestImageFile: 'TestImage.jpg',
    HtmlReportFile: 'TestReport.html',
    PdfReportFile: 'TestReport.pdf',
    TestResultsJson: 'test-results.json',
  },

  /**
   * Test tags for filtering
   */
  Tags: {
    Smoke: '@smoke',
    Regression: '@regression',
    Critical: '@critical',
    Api: '@api',
    Visual: '@visual',
  },

  /**
   * User roles - CUSTOMIZE FOR YOUR APPLICATION
   */
  Roles: {
    Admin: 'Admin',
    User: 'User',
    Guest: 'Guest',
  },

  /**
   * Validation messages
   */
  ValidationMessages: {
    RequiredField: 'This field is required',
    InvalidEmail: 'Please enter a valid email address',
    InvalidPassword: 'Invalid password',
  },

  /**
   * API endpoints - CUSTOMIZE FOR YOUR APPLICATION
   */
  ApiEndpoints: {
    Login: '/api/login',
    Users: '/api/users',
    Dashboard: '/api/dashboard',
  },
} as const;

// Export type for TypeScript intellisense
export type TestConstantsType = typeof TestConstants;
