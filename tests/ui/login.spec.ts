import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";

const VALID_USER = process.env.TEST_USERNAME ?? "qa_user";
const VALID_PASS = process.env.TEST_PASSWORD ?? "Test@1234";

test.describe("Authentication", () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test("should login with valid credentials", async () => {
    await loginPage.login(VALID_USER, VALID_PASS);
    await loginPage.expectLoggedIn();
  });

  test("should reject invalid password", async () => {
    await loginPage.login(VALID_USER, "WrongPassword!");
    await loginPage.expectLoginError();
  });

  test("should reject empty credentials", async ({ page }) => {
    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();
    // Form validation should prevent submission
    await expect(page.locator("#username")).toBeFocused();
  });

  test("should logout successfully", async () => {
    await loginPage.login(VALID_USER, VALID_PASS);
    await loginPage.expectLoggedIn();
    await loginPage.logout();
    // Should be back on the login page
    await expect(loginPage["usernameInput"]).toBeVisible();
  });

  test("should persist session on page refresh", async ({ page }) => {
    await loginPage.login(VALID_USER, VALID_PASS);
    await loginPage.expectLoggedIn();
    await page.reload();
    await loginPage.expectLoggedIn();
  });
});
