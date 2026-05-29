import { type Page, type Locator, expect } from "@playwright/test";

/**
 * Base page object providing shared navigation, interaction helpers,
 * and assertion utilities used by all page objects.
 */
export class BasePage {
  constructor(protected readonly page: Page) {}

  /** Navigate to a path relative to baseURL. */
  async navigate(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: "domcontentloaded" });
  }

  /** Click a locator with built-in retry and visibility check. */
  async safeClick(locator: Locator): Promise<void> {
    await locator.waitFor({ state: "visible" });
    await locator.click();
  }

  /** Fill an input, clearing any existing value first. */
  async safeFill(locator: Locator, value: string): Promise<void> {
    await locator.waitFor({ state: "visible" });
    await locator.clear();
    await locator.fill(value);
  }

  /** Assert a toast / alert banner contains expected text. */
  async expectToast(text: string): Promise<void> {
    const toast = this.page.locator('[role="alert"], .toast, .notification');
    await expect(toast).toContainText(text, { timeout: 10_000 });
  }

  /** Take a named screenshot for debugging. */
  async screenshot(name: string): Promise<void> {
    await this.page.screenshot({
      path: `reports/screenshots/${name}.png`,
      fullPage: true,
    });
  }

  /** Wait for the page to reach a network-idle state. */
  async waitForStable(): Promise<void> {
    await this.page.waitForLoadState("networkidle");
  }

  /** Return the current page title. */
  async getTitle(): Promise<string> {
    return this.page.title();
  }
}
