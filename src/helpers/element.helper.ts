import { Page, Locator, ElementHandle } from '@playwright/test';
import { TestConstants } from '../config/test.constants';

/**
 * Element Helper
 * Equivalent to ElementHelper.cs - Reusable element interaction methods
 */
export class ElementHelper {
  private readonly page: Page;
  private readonly defaultTimeout: number;

  constructor(page: Page) {
    this.page = page;
    this.defaultTimeout = TestConstants.Timeouts.DefaultElementWait;
  }

  // ============================================================
  // Element Visibility & Presence
  // ============================================================

  /**
   * Check if element is present in DOM
   */
  async isElementPresent(locator: Locator, timeout?: number): Promise<boolean> {
    try {
      await locator.waitFor({
        state: 'attached',
        timeout: timeout || this.defaultTimeout,
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if element is visible
   */
  async isElementVisible(locator: Locator, timeout?: number): Promise<boolean> {
    try {
      await locator.waitFor({
        state: 'visible',
        timeout: timeout || this.defaultTimeout,
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if element is enabled
   */
  async isElementEnabled(locator: Locator): Promise<boolean> {
    return await locator.isEnabled();
  }

  /**
   * Wait for element to be visible
   */
  async waitForElementVisible(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({
      state: 'visible',
      timeout: timeout || this.defaultTimeout,
    });
  }

  /**
   * Wait for element to be hidden
   */
  async waitForElementHidden(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({
      state: 'hidden',
      timeout: timeout || this.defaultTimeout,
    });
  }

  /**
   * Wait for element to be attached to DOM
   */
  async waitForElementAttached(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({
      state: 'attached',
      timeout: timeout || this.defaultTimeout,
    });
  }

  // ============================================================
  // Click Operations
  // ============================================================

  /**
   * Safe click with retry logic
   */
  async safeClick(locator: Locator, timeout?: number, retries = 3): Promise<void> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        await locator.click({ timeout: timeout || this.defaultTimeout });
        return;
      } catch (error) {
        if (attempt === retries) {
          throw new Error(`Failed to click element after ${retries} attempts: ${error}`);
        }
        await this.page.waitForTimeout(TestConstants.Timeouts.PollingInterval);
      }
    }
  }

  /**
   * Force click using JavaScript
   */
  async forceClick(locator: Locator): Promise<void> {
    await locator.click({ force: true });
  }

  /**
   * Click if element exists
   */
  async clickIfExists(locator: Locator, timeout?: number): Promise<boolean> {
    try {
      if (await this.isElementVisible(locator, timeout || TestConstants.Timeouts.ShortWait)) {
        await locator.click();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  /**
   * Double click element
   */
  async doubleClick(locator: Locator): Promise<void> {
    await locator.dblclick();
  }

  /**
   * Right click element
   */
  async rightClick(locator: Locator): Promise<void> {
    await locator.click({ button: 'right' });
  }

  // ============================================================
  // Input Operations
  // ============================================================

  /**
   * Clear and fill input
   */
  async clearAndFill(locator: Locator, value: string): Promise<void> {
    await locator.clear();
    await locator.fill(value);
  }

  /**
   * Type text character by character
   */
  async typeText(locator: Locator, text: string, delay = 50): Promise<void> {
    await locator.type(text, { delay });
  }

  /**
   * Get input value
   */
  async getInputValue(locator: Locator): Promise<string> {
    return await locator.inputValue();
  }

  /**
   * Clear input using keyboard
   */
  async clearInputWithKeyboard(locator: Locator): Promise<void> {
    await locator.click();
    await this.page.keyboard.press('Control+A');
    await this.page.keyboard.press('Backspace');
  }

  // ============================================================
  // Text Operations
  // ============================================================

  /**
   * Get text from element
   */
  async getText(locator: Locator): Promise<string> {
    return (await locator.textContent()) || '';
  }

  /**
   * Get inner text
   */
  async getInnerText(locator: Locator): Promise<string> {
    return await locator.innerText();
  }

  /**
   * Check if element contains text
   */
  async containsText(locator: Locator, text: string): Promise<boolean> {
    const elementText = await this.getText(locator);
    return elementText.includes(text);
  }

  // ============================================================
  // Dropdown Operations
  // ============================================================

  /**
   * Select option by visible text from a standard HTML <select>
   * Equivalent to ElementHelper.SelectDropdownOption(..., "text", optionText)
   */
  async selectDropdownOptionByText(dropdownLocator: Locator, optionText: string): Promise<void> {
    await dropdownLocator.waitFor({ state: 'visible', timeout: this.defaultTimeout });
    await dropdownLocator.selectOption({ label: optionText });
  }

  /**
   * Select option by value attribute from a standard HTML <select>
   */
  async selectDropdownOptionByValue(dropdownLocator: Locator, value: string): Promise<void> {
    await dropdownLocator.waitFor({ state: 'visible', timeout: this.defaultTimeout });
    await dropdownLocator.selectOption({ value });
  }

  /**
   * Select option by index from a standard HTML <select>
   */
  async selectDropdownOptionByIndex(dropdownLocator: Locator, index: number): Promise<void> {
    await dropdownLocator.waitFor({ state: 'visible', timeout: this.defaultTimeout });
    await dropdownLocator.selectOption({ index });
  }

  /**
   * Get currently selected option text from a standard HTML <select>
   */
  async getSelectedDropdownText(dropdownLocator: Locator): Promise<string> {
    await dropdownLocator.waitFor({ state: 'attached', timeout: this.defaultTimeout });
    return await dropdownLocator.locator('option:checked').textContent().then((t) => t?.trim() || '');
  }

  /**
   * Select Kendo dropdown by clicking and selecting option
   */
  async selectKendoDropdown(dropdownLocator: Locator, optionText: string): Promise<void> {
    await dropdownLocator.click();
    await this.page.waitForTimeout(TestConstants.Timeouts.AnimationWait);
    
    const optionLocator = this.page.locator(
      `//li[@role='option' and normalize-space()='${optionText}']`
    );
    await optionLocator.click();
  }

  /**
   * Select Kendo dropdown first available option
   */
  async selectKendoDropdownFirstOption(dropdownLocator: Locator): Promise<void> {
    await dropdownLocator.click();
    await this.page.waitForTimeout(TestConstants.Timeouts.AnimationWait);
    
    const firstOption = this.page.locator(
      "(//li[@role='option' and not(contains(@class,'k-state-disabled'))][1])[1]"
    );
    await firstOption.click();
  }

  /**
   * Select Kendo dropdown by index
   */
  async selectKendoDropdownByIndex(dropdownLocator: Locator, index: number): Promise<void> {
    await dropdownLocator.click();
    await this.page.waitForTimeout(TestConstants.Timeouts.AnimationWait);
    
    const optionLocator = this.page.locator(`//li[@data-offset-index='${index}']`);
    await optionLocator.click();
  }

  /**
   * Select from Select2 dropdown (same pattern as ElementHelper.SelectFromSelect2Dropdown in C#)
   *
   * 1) Click the visible Select2 box (#select2-...-container)
   * 2) Type into the search field
   * 3) Click the matching option in the results list
   */
  async selectSelect2Option(containerLocator: Locator, optionText: string): Promise<void> {
    await containerLocator.scrollIntoViewIfNeeded();
    await containerLocator.click();

    const searchInput = this.page.locator("input.select2-search__field").last();
    await searchInput.waitFor({ state: 'visible', timeout: this.defaultTimeout });
    await searchInput.fill(optionText);

    const option = this.page.locator(
      `//ul[contains(@class,'select2-results__options')]/li[contains(normalize-space(),'${optionText}')]`
    ).first();

    await option.waitFor({ state: 'visible', timeout: this.defaultTimeout });
    await option.click();

    // Confirm the closed Select2 shows the selected text
    await this.page
      .locator(`span.select2-selection__rendered:has-text("${optionText}")`)
      .first()
      .waitFor({ state: 'visible', timeout: this.defaultTimeout });
  }

  // ============================================================
  // Scroll Operations
  // ============================================================

  /**
   * Scroll element into view
   */
  async scrollIntoView(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  /**
   * Scroll to top of page
   */
  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  /**
   * Scroll to bottom of page
   */
  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  /**
   * Scroll by pixels
   */
  async scrollBy(x: number, y: number): Promise<void> {
    await this.page.evaluate(({ x, y }) => window.scrollBy(x, y), { x, y });
  }

  // ============================================================
  // Hover & Drag Operations
  // ============================================================

  /**
   * Hover over element
   */
  async hover(locator: Locator): Promise<void> {
    await locator.hover();
  }

  /**
   * Drag and drop
   */
  async dragAndDrop(sourceLocator: Locator, targetLocator: Locator): Promise<void> {
    await sourceLocator.dragTo(targetLocator);
  }

  // ============================================================
  // Attribute Operations
  // ============================================================

  /**
   * Get element attribute
   */
  async getAttribute(locator: Locator, attributeName: string): Promise<string | null> {
    return await locator.getAttribute(attributeName);
  }

  /**
   * Check if element has attribute
   */
  async hasAttribute(locator: Locator, attributeName: string): Promise<boolean> {
    const value = await locator.getAttribute(attributeName);
    return value !== null;
  }

  /**
   * Check if element has class
   */
  async hasClass(locator: Locator, className: string): Promise<boolean> {
    const classAttr = await locator.getAttribute('class');
    return classAttr?.includes(className) || false;
  }

  // ============================================================
  // Wait Operations
  // ============================================================

  /**
   * Wait for page load complete
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for URL to contain text
   */
  async waitForUrlContains(text: string, timeout?: number): Promise<void> {
    await this.page.waitForURL(`**/*${text}*`, {
      timeout: timeout || this.defaultTimeout,
    });
  }

  /**
   * Wait for network idle
   */
  async waitForNetworkIdle(timeout?: number): Promise<void> {
    await this.page.waitForLoadState('networkidle', {
      timeout: timeout || this.defaultTimeout,
    });
  }

  // ============================================================
  // Table Operations
  // ============================================================

  /**
   * Get table row count
   */
  async getTableRowCount(tableLocator: Locator): Promise<number> {
    const rows = tableLocator.locator('tbody tr');
    return await rows.count();
  }

  /**
   * Get cell value from table
   */
  async getTableCellValue(
    tableLocator: Locator,
    rowIndex: number,
    columnIndex: number
  ): Promise<string> {
    const cell = tableLocator.locator(`tbody tr:nth-child(${rowIndex + 1}) td:nth-child(${columnIndex + 1})`);
    return await this.getText(cell);
  }

  /**
   * Click on table row
   */
  async clickTableRow(tableLocator: Locator, rowIndex: number): Promise<void> {
    const row = tableLocator.locator(`tbody tr:nth-child(${rowIndex + 1})`);
    await row.click();
  }

  // ============================================================
  // Checkbox & Radio Operations
  // ============================================================

  /**
   * Check checkbox if not already checked
   */
  async check(locator: Locator): Promise<void> {
    await locator.check();
  }

  /**
   * Uncheck checkbox if checked
   */
  async uncheck(locator: Locator): Promise<void> {
    await locator.uncheck();
  }

  /**
   * Set checkbox state
   */
  async setCheckboxState(locator: Locator, checked: boolean): Promise<void> {
    await locator.setChecked(checked);
  }

  /**
   * Check if checkbox is checked
   */
  async isChecked(locator: Locator): Promise<boolean> {
    return await locator.isChecked();
  }

  // ============================================================
  // File Operations
  // ============================================================

  /**
   * Upload file
   */
  async uploadFile(inputLocator: Locator, filePath: string): Promise<void> {
    await inputLocator.setInputFiles(filePath);
  }

  /**
   * Upload multiple files
   */
  async uploadMultipleFiles(inputLocator: Locator, filePaths: string[]): Promise<void> {
    await inputLocator.setInputFiles(filePaths);
  }

  // ============================================================
  // Frame Operations
  // ============================================================

  /**
   * Get frame by name or URL
   */
  getFrame(nameOrUrl: string): any {
    return this.page.frame(nameOrUrl);
  }

  /**
   * Get frame locator
   */
  getFrameLocator(selector: string) {
    return this.page.frameLocator(selector);
  }
}

/**
 * Create ElementHelper instance for a page
 */
export function createElementHelper(page: Page): ElementHelper {
  return new ElementHelper(page);
}
