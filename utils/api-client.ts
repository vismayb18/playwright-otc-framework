import { request, type APIRequestContext } from "@playwright/test";

/**
 * Lightweight API client for direct REST calls during E2E tests.
 * Useful for test setup/teardown (e.g. creating seed data) without
 * going through the UI.
 */
export class ApiClient {
  private context: APIRequestContext | null = null;
  private token: string = "";

  constructor(private baseURL: string) {}

  /** Initialise the request context. */
  async init(): Promise<void> {
    this.context = await request.newContext({ baseURL: this.baseURL });
  }

  /** Authenticate and store the token for subsequent requests. */
  async authenticate(username: string, password: string): Promise<string> {
    const response = await this.context!.post("/auth/login", {
      data: { username, password },
    });
    const body = await response.json();
    this.token = body.token;
    return this.token;
  }

  /** Create an order via API (bypasses UI for faster test setup). */
  async createOrder(customerId: string, lineItems: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
  }>): Promise<{ orderId: string; total: number }> {
    const response = await this.context!.post("/orders", {
      headers: { Authorization: `Bearer ${this.token}` },
      data: { customerId, lineItems },
    });
    return response.json();
  }

  /** Retrieve an order by ID. */
  async getOrder(orderId: string): Promise<Record<string, unknown>> {
    const response = await this.context!.get(`/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${this.token}` },
    });
    return response.json();
  }

  /** Process a payment for an order. */
  async processPayment(orderId: string, amount: number, card: {
    number: string;
    expiry: string;
    cvv: string;
  }): Promise<Record<string, unknown>> {
    const response = await this.context!.post("/payments", {
      headers: { Authorization: `Bearer ${this.token}` },
      data: { orderId, amount, card },
    });
    return response.json();
  }

  /** Clean up the request context. */
  async dispose(): Promise<void> {
    await this.context?.dispose();
  }
}
