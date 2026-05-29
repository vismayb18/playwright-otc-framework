import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/LoginPage";
import { OrderPage } from "../../pages/OrderPage";
import { PaymentPage } from "../../pages/PaymentPage";

const VALID_USER = process.env.TEST_USERNAME ?? "qa_user";
const VALID_PASS = process.env.TEST_PASSWORD ?? "Test@1234";

const TEST_CARD = {
  number: "4111111111111111",
  expiry: "12/28",
  cvv: "123",
};

const DECLINED_CARD = {
  number: "4000000000000002",
  expiry: "12/28",
  cvv: "123",
};

test.describe("Payment Processing", () => {
  let paymentPage: PaymentPage;
  let orderId: string;

  test.beforeEach(async ({ page }) => {
    // Authenticate and create an order to pay for
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(VALID_USER, VALID_PASS);

    const orderPage = new OrderPage(page);
    await orderPage.goto();
    await orderPage.createNewOrder();
    await orderPage.selectCustomer("Acme Corp");
    await orderPage.addLineItem("Widget Pro", 2);
    await orderPage.submitOrder();
    orderId = await orderPage.expectOrderConfirmed();

    paymentPage = new PaymentPage(page);
    await paymentPage.goto();
  });

  test("should process payment with valid card", async () => {
    await paymentPage.searchOrder(orderId);
    const amount = await paymentPage.getPaymentAmount();
    expect(amount).toBeTruthy();

    await paymentPage.processPayment(TEST_CARD);
    await paymentPage.expectPaymentSuccess();
  });

  test("should reject declined card", async () => {
    await paymentPage.searchOrder(orderId);
    await paymentPage.processPayment(DECLINED_CARD);
    await paymentPage.expectPaymentFailure();
  });

  test("should process a refund", async () => {
    await paymentPage.searchOrder(orderId);
    await paymentPage.processPayment(TEST_CARD);
    await paymentPage.expectPaymentSuccess();

    await paymentPage.initiateRefund("Customer requested cancellation");
    await paymentPage.expectRefundProcessed();
  });
});
