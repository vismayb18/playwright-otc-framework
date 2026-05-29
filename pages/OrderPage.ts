import { type Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

/**
 * Page object for the order entry and management workflow.
 * Covers: order creation, line items, discounts, and submission.
 */
export class OrderPage extends BasePage {
  // ── Locators ──────────────────────────────────────────────────────
  private readonly newOrderButton = this.page.locator('[data-testid="new-order"]');
  private readonly customerDropdown = this.page.locator("#customer-select");
  private readonly productSearch = this.page.locator("#product-search");
  private readonly quantityInput = this.page.locator("#quantity");
  private readonly addLineButton = this.page.locator('[data-testid="add-line-item"]');
  private readonly discountInput = this.page.locator("#discount");
  private readonly orderTotal = this.page.locator('[data-testid="order-total"]');
  private readonly submitButton = this.page.locator('[data-testid="submit-order"]');
  private readonly confirmationBanner = this.page.locator('[data-testid="order-confirmation"]');
  private readonly orderIdLabel = this.page.locator('[data-testid="order-id"]');
  private readonly lineItemRows = this.page.locator('[data-testid="line-item-row"]');

  constructor(page: Page) {
    super(page);
  }

  /** Navigate to the orders page. */
  async goto(): Promise<void> {
    await this.navigate("/orders");
  }

  /** Start a new order. */
  async createNewOrder(): Promise<void> {
    await this.safeClick(this.newOrderButton);
    await this.waitForStable();
  }

  /** Select a customer from the dropdown. */
  async selectCustomer(customerName: string): Promise<void> {
    await this.customerDropdown.selectOption({ label: customerName });
  }

  /** Add a line item to the current order. */
  async addLineItem(product: string, quantity: number): Promise<void> {
    await this.safeFill(this.productSearch, product);
    // Select the first matching suggestion
    await this.page
      .locator('.product-suggestion', { hasText: product })
      .first()
      .click();
    await this.safeFill(this.quantityInput, quantity.toString());
    await this.safeClick(this.addLineButton);
  }

  /** Apply a discount percentage to the order. */
  async applyDiscount(percentage: number): Promise<void> {
    await this.safeFill(this.discountInput, percentage.toString());
    // Trigger calculation
    await this.discountInput.press("Tab");
  }

  /** Submit the current order. */
  async submitOrder(): Promise<void> {
    await this.safeClick(this.submitButton);
    await this.waitForStable();
  }

  /** Assert the order confirmation is displayed and return the order ID. */
  async expectOrderConfirmed(): Promise<string> {
    await expect(this.confirmationBanner).toBeVisible({ timeout: 15_000 });
    const orderId = await this.orderIdLabel.textContent();
    return orderId?.trim() ?? "";
  }

  /** Get the displayed order total. */
  async getOrderTotal(): Promise<string> {
    return (await this.orderTotal.textContent())?.trim() ?? "";
  }

  /** Get the current number of line items. */
  async getLineItemCount(): Promise<number> {
    return this.lineItemRows.count();
  }
}
