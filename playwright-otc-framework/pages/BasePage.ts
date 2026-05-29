import { type Page, type Locator, expect } from "@playwright/test";

/**
 * Base page object providing shared navigation, interaction helpers,
 * and assertion utilities used by all page objects.
 */
export class BasePage {
  constructor(protected readonly page: Page) {}

  async navigate(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: "domcontentloaded" });
  }

  async safeClick(locator: Locator): Promise<void> {
    await locator.waitFor({ state: "visible" });
    await locator.click();
  }

  async safeFill(locator: Locator, value: string): Promise<void> {
    await locator.waitFor({ state: "visible" });
    await locator.clear();
    await locator.fill(value);
  }

  async expectToast(text: string): Promise<void> {
    const toast = this.page.locator('[role="alert"], .toast, .notification');
    await expect(toast).toContainText(text, { timeout: 10_000 });
  }

  async screenshot(name: string): Promise<void> {
    await this.page.screenshot({
      path: `reports/screenshots/${name}.png`,
      fullPage: true,
    });
  }

  async waitForStable(): Promise<void> {
    await this.page.waitForLoadState("networkidle");
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }
}
