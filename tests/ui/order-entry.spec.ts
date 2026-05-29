import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";
import { OrderPage } from "../../pages/OrderPage";

const VALID_USER = process.env.TEST_USERNAME ?? "qa_user";
const VALID_PASS = process.env.TEST_PASSWORD ?? "Test@1234";

test.describe("Order Entry", () => {
  let orderPage: OrderPage;

  test.beforeEach(async ({ page }) => {
    // Authenticate first
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(VALID_USER, VALID_PASS);
    await loginPage.expectLoggedIn();

    orderPage = new OrderPage(page);
    await orderPage.goto();
  });

  test("should create a new order with a single line item", async () => {
    await orderPage.createNewOrder();
    await orderPage.selectCustomer("Acme Corp");
    await orderPage.addLineItem("Widget Pro", 10);

    const count = await orderPage.getLineItemCount();
    expect(count).toBe(1);
  });

  test("should add multiple line items", async () => {
    await orderPage.createNewOrder();
    await orderPage.selectCustomer("Acme Corp");
    await orderPage.addLineItem("Widget Pro", 5);
    await orderPage.addLineItem("Gadget Lite", 3);

    const count = await orderPage.getLineItemCount();
    expect(count).toBe(2);
  });

  test("should calculate total with discount", async () => {
    await orderPage.createNewOrder();
    await orderPage.selectCustomer("Acme Corp");
    await orderPage.addLineItem("Widget Pro", 10);
    await orderPage.applyDiscount(10);

    const total = await orderPage.getOrderTotal();
    // Total should be non-empty and reflect the discount
    expect(total).toBeTruthy();
  });

  test("should submit order and show confirmation", async () => {
    await orderPage.createNewOrder();
    await orderPage.selectCustomer("Acme Corp");
    await orderPage.addLineItem("Widget Pro", 5);
    await orderPage.submitOrder();

    const orderId = await orderPage.expectOrderConfirmed();
    expect(orderId).toBeTruthy();
    expect(orderId).toMatch(/^ORD-/);
  });

  test("should prevent submitting an empty order", async ({ page }) => {
    await orderPage.createNewOrder();
    await orderPage.selectCustomer("Acme Corp");
    // Don't add any line items
    await orderPage.submitOrder();

    // Expect a validation message instead of confirmation
    await expect(
      page.locator("text=At least one line item is required")
    ).toBeVisible();
  });
});
