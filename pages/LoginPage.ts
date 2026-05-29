import { type Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * Page object for the login / authentication workflow.
 */
export class LoginPage extends BasePage {
  // ── Locators ──────────────────────────────────────────────────────
  private readonly usernameInput = this.page.locator("#username");
  private readonly passwordInput = this.page.locator("#password");
  private readonly loginButton = this.page.locator('button[type="submit"]');
  private readonly errorMessage = this.page.locator(".error-message, [role='alert']");
  private readonly userMenu = this.page.locator('[data-testid="user-menu"]');
  private readonly logoutLink = this.page.locator('text=Logout');

  constructor(page: Page) {
    super(page);
  }

  /** Navigate to the login page. */
  async goto(): Promise<void> {
    await this.navigate("/login");
  }

  /** Perform a full login with the given credentials. */
  async login(username: string, password: string): Promise<void> {
    await this.safeFill(this.usernameInput, username);
    await this.safeFill(this.passwordInput, password);
    await this.safeClick(this.loginButton);
    await this.waitForStable();
  }

  /** Assert that login succeeded by checking for the user menu. */
  async expectLoggedIn(): Promise<void> {
    await expect(this.userMenu).toBeVisible({ timeout: 10_000 });
  }

  /** Assert that a login error is displayed. */
  async expectLoginError(message?: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    if (message) {
      await expect(this.errorMessage).toContainText(message);
    }
  }

  /** Log out from the application. */
  async logout(): Promise<void> {
    await this.safeClick(this.userMenu);
    await this.safeClick(this.logoutLink);
    await expect(this.usernameInput).toBeVisible({ timeout: 10_000 });
  }
}
