import { type Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class LoginPage extends BasePage {
  private readonly usernameInput = this.page.locator("#username");
  private readonly passwordInput = this.page.locator("#password");
  private readonly loginButton = this.page.locator('button[type="submit"]');
  private readonly errorMessage = this.page.locator(".error-message, [role='alert']");
  private readonly userMenu = this.page.locator('[data-testid="user-menu"]');
  private readonly logoutLink = this.page.locator('text=Logout');

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigate("/login");
  }

  async login(username: string, password: string): Promise<void> {
    await this.safeFill(this.usernameInput, username);
    await this.safeFill(this.passwordInput, password);
    await this.safeClick(this.loginButton);
    await this.waitForStable();
  }

  async expectLoggedIn(): Promise<void> {
    await expect(this.userMenu).toBeVisible({ timeout: 10_000 });
  }

  async expectLoginError(message?: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    if (message) {
      await expect(this.errorMessage).toContainText(message);
    }
  }

  async logout(): Promise<void> {
    await this.safeClick(this.userMenu);
    await this.safeClick(this.logoutLink);
    await expect(this.usernameInput).toBeVisible({ timeout: 10_000 });
  }
}
