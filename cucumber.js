/**
 * Cucumber Configuration
 * 
 * This file configures how Cucumber runs BDD tests
 */
module.exports = {
  default: {
    // Feature files location
    paths: ['tests/features/**/*.feature'],
    
    // Step definitions and support files
    require: [
      'tests/step-definitions/**/*.ts',
      'tests/support/**/*.ts',
    ],
    
    // Use ts-node for TypeScript
    requireModule: ['ts-node/register'],
    
    // Output format
    format: [
      'progress-bar',
      'html:reports/cucumber-report.html',
      'json:reports/cucumber-report.json',
    ],
    
    // Parallel execution (set to 1 for serial)
    parallel: 1,
    
    // Tags to run (override with --tags)
    // tags: '@smoke',
    
    // Fail fast on first failure
    failFast: false,
    
    // Strict mode - fail if there are pending/undefined steps
    strict: true,
    
    // Timeout for each step (in milliseconds)
    timeout: 60000,
  },
  
  // Smoke test profile
  smoke: {
    paths: ['tests/features/**/*.feature'],
    require: ['tests/step-definitions/**/*.ts', 'tests/support/**/*.ts'],
    requireModule: ['ts-node/register'],
    format: ['progress-bar', 'html:reports/cucumber-report.html'],
    tags: '@smoke',
  },
  
  // Regression test profile
  regression: {
    paths: ['tests/features/**/*.feature'],
    require: ['tests/step-definitions/**/*.ts', 'tests/support/**/*.ts'],
    requireModule: ['ts-node/register'],
    format: ['progress-bar', 'html:reports/cucumber-report.html'],
    tags: '@regression',
  },
};
