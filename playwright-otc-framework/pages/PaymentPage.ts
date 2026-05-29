import { type Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class PaymentPage extends BasePage {
  private readonly orderIdInput = this.page.locator("#payment-order-id");
  private readonly searchOrderButton = this.page.locator('[data-testid="search-order"]');
  private readonly paymentAmount = this.page.locator('[data-testid="payment-amount"]');
  private readonly cardNumberInput = this.page.locator("#card-number");
  private readonly expiryInput = this.page.locator("#card-expiry");
  private readonly cvvInput = this.page.locator("#card-cvv");
  private readonly processButton = this.page.locator('[data-testid="process-payment"]');
  private readonly paymentStatus = this.page.locator('[data-testid="payment-status"]');
  private readonly refundButton = this.page.locator('[data-testid="initiate-refund"]');
  private readonly refundReasonInput = this.page.locator("#refund-reason");
  private readonly confirmRefundButton = this.page.locator('[data-testid="confirm-refund"]');
  private readonly refundStatus = this.page.locator('[data-testid="refund-status"]');

  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigate("/payments");
  }

  async searchOrder(orderId: string): Promise<void> {
    await this.safeFill(this.orderIdInput, orderId);
    await this.safeClick(this.searchOrderButton);
    await this.waitForStable();
  }

  async getPaymentAmount(): Promise<string> {
    return (await this.paymentAmount.textContent())?.trim() ?? "";
  }

  async processPayment(card: { number: string; expiry: string; cvv: string }): Promise<void> {
    await this.safeFill(this.cardNumberInput, card.number);
    await this.safeFill(this.expiryInput, card.expiry);
    await this.safeFill(this.cvvInput, card.cvv);
    await this.safeClick(this.processButton);
    await this.waitForStable();
  }

  async expectPaymentSuccess(): Promise<void> {
    await expect(this.paymentStatus).toContainText("Success", { timeout: 15_000 });
  }

  async expectPaymentFailure(reason?: string): Promise<void> {
    await expect(this.paymentStatus).toContainText("Failed");
    if (reason) {
      await expect(this.paymentStatus).toContainText(reason);
    }
  }

  async initiateRefund(reason: string): Promise<void> {
    await this.safeClick(this.refundButton);
    await this.safeFill(this.refundReasonInput, reason);
    await this.safeClick(this.confirmRefundButton);
    await this.waitForStable();
  }

  async expectRefundProcessed(): Promise<void> {
    await expect(this.refundStatus).toContainText("Refunded", { timeout: 15_000 });
  }
}
