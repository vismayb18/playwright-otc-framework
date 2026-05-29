import { type Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class OrderPage extends BasePage {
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

  async goto(): Promise<void> {
    await this.navigate("/orders");
  }

  async createNewOrder(): Promise<void> {
    await this.safeClick(this.newOrderButton);
    await this.waitForStable();
  }

  async selectCustomer(customerName: string): Promise<void> {
    await this.customerDropdown.selectOption({ label: customerName });
  }

  async addLineItem(product: string, quantity: number): Promise<void> {
    await this.safeFill(this.productSearch, product);
    await this.page.locator('.product-suggestion', { hasText: product }).first().click();
    await this.safeFill(this.quantityInput, quantity.toString());
    await this.safeClick(this.addLineButton);
  }

  async applyDiscount(percentage: number): Promise<void> {
    await this.safeFill(this.discountInput, percentage.toString());
    await this.discountInput.press("Tab");
  }

  async submitOrder(): Promise<void> {
    await this.safeClick(this.submitButton);
    await this.waitForStable();
  }

  async expectOrderConfirmed(): Promise<string> {
    await expect(this.confirmationBanner).toBeVisible({ timeout: 15_000 });
    const orderId = await this.orderIdLabel.textContent();
    return orderId?.trim() ?? "";
  }

  async getOrderTotal(): Promise<string> {
    return (await this.orderTotal.textContent())?.trim() ?? "";
  }

  async getLineItemCount(): Promise<number> {
    return this.lineItemRows.count();
  }
}
