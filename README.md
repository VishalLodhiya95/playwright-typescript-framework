# Playwright + TypeScript + Cucumber BDD Test Framework

A test automation framework using **Cucumber BDD** (Gherkin) with **Playwright** as the browser automation library.

## Project Structure

```
hoffman-cabinets-playwright/
├── playwright.config.ts           # Playwright browser defaults (codegen / reference)
├── cucumber.js                    # Cucumber BDD configuration
├── package.json
├── tsconfig.json
│
├── src/
│   ├── config/                    # App config & test constants
│   ├── pages/                     # Page objects
│   ├── helpers/                   # Utility helpers
│   ├── data/                      # Test data repository
│   └── reporters/                 # Email / report helpers
│
├── tests/
│   ├── features/                  # Gherkin feature files
│   ├── step-definitions/          # Cucumber step definitions
│   └── support/                   # World + hooks
│
└── reports/
```

## Getting Started

### Installation

```bash
npm install
npx playwright install
```

### Configure Environment

```bash
cp .env.example .env
# Edit .env with your settings
```

## Running Tests

```bash
# Run all BDD tests (currently login)
npm test

# Run login only
npx cucumber-js --tags "@login"

# Run by tag
npm run test:smoke
npm run test:tags "@login and @smoke"

# Run specific feature
npx cucumber-js tests/features/login.feature
```

## Writing BDD Tests

### 1. Create a Feature File

```gherkin
# tests/features/my-feature.feature
@myfeature
Feature: My Feature
  As a user
  I want to do something
  So that I achieve a goal

  Background:
    Given I am logged in as "Admin"

  @smoke
  Scenario: Do something successfully
    Given I am on the dashboard
    When I click on "Create New"
    And I fill "Name" with "Test Item"
    And I click on "Save"
    Then I should see "Item created successfully"
```

### 2. Create Step Definitions

```typescript
// tests/step-definitions/my-feature.steps.ts
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';

Given('I am on the dashboard', async function (this: CustomWorld) {
  await this.page.goto('/dashboard');
});

When('I click on {string}', async function (this: CustomWorld, text: string) {
  await this.page.getByText(text).click();
});

Then('I should see {string}', async function (this: CustomWorld, text: string) {
  await expect(this.page.getByText(text)).toBeVisible();
});
```

### 3. Add Page Object (if needed)

```typescript
// src/pages/my-feature.page.ts
import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

export class MyFeaturePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  get createButton(): Locator {
    return this.page.locator('#create-btn');
  }
}
```

### 4. Register Page in World

```typescript
// tests/support/world.ts
import { MyFeaturePage } from '../../src/pages/my-feature.page';

export class CustomWorld extends World {
  myFeaturePage!: MyFeaturePage;

  private initPageObjects(): void {
    this.loginPage = new LoginPage(this.page);
    this.myFeaturePage = new MyFeaturePage(this.page);
  }
}
```

## Test Tags

| Tag           | Description                |
|---------------|----------------------------|
| `@smoke`      | Quick verification tests   |
| `@regression` | Full regression suite      |
| `@critical`   | Critical path tests        |
| `@login`      | Login-related tests        |
| `@skip`       | Skip this test             |
| `@wip`        | Work in progress           |

## Architecture Mapping (C# to TypeScript)

| C# Component            | TypeScript Equivalent               |
|-------------------------|-------------------------------------|
| `BasePage.cs`           | `src/pages/base.page.ts`            |
| `BaseSteps.cs`          | `tests/support/world.ts`            |
| `ApplicationHooks.cs`   | `tests/support/hooks.ts`            |
| `*.feature`             | `tests/features/*.feature`          |
| `*Steps.cs`             | `tests/step-definitions/*.steps.ts` |
| `AppConfigReader.cs`    | `src/config/app.config.ts`          |
| `ElementHelper.cs`      | `src/helpers/element.helper.ts`     |

## Reports

```bash
npm run report
# Cucumber reports:
# - reports/cucumber-report.html
# - reports/cucumber-report.json
```

## Key Concepts

### World Class
`CustomWorld` in `tests/support/world.ts` holds shared state between steps: browser/page, page objects, and test data.

### Hooks
`tests/support/hooks.ts` runs at lifecycle points: `BeforeAll` / `AfterAll`, `Before` / `After`, and tagged hooks.

### Page Objects
`src/pages/` encapsulate locators and actions, inherited from `BasePage`.

## License

ISC License
