/**
 * Test data generators for consistent, readable test setup.
 * Generates deterministic data for orders, customers, and payments.
 */

let counter = 0;

function nextId(prefix: string): string {
  counter++;
  return `${prefix}-${String(counter).padStart(4, "0")}`;
}

/** Reset the counter between test suites. */
export function resetTestData(): void {
  counter = 0;
}

// ── Customers ───────────────────────────────────────────────────────

export interface TestCustomer {
  id: string;
  name: string;
  email: string;
}

export function createCustomer(overrides?: Partial<TestCustomer>): TestCustomer {
  const id = nextId("CUST");
  return {
    id,
    name: `Test Customer ${counter}`,
    email: `customer${counter}@test.com`,
    ...overrides,
  };
}

// ── Line Items ──────────────────────────────────────────────────────

export interface TestLineItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export function createLineItem(overrides?: Partial<TestLineItem>): TestLineItem {
  return {
    productId: nextId("PROD"),
    productName: `Product ${counter}`,
    quantity: 5,
    unitPrice: 49.99,
    ...overrides,
  };
}

export function createLineItems(count: number): TestLineItem[] {
  return Array.from({ length: count }, () => createLineItem());
}

// ── Orders ──────────────────────────────────────────────────────────

export interface TestOrder {
  customerId: string;
  lineItems: TestLineItem[];
  discountPct: number;
}

export function createOrder(overrides?: Partial<TestOrder>): TestOrder {
  return {
    customerId: "CUST-001",
    lineItems: [createLineItem()],
    discountPct: 0,
    ...overrides,
  };
}

export function createOrderWithDiscount(pct: number): TestOrder {
  return createOrder({ discountPct: pct });
}

// ── Cards ───────────────────────────────────────────────────────────

export interface TestCard {
  number: string;
  expiry: string;
  cvv: string;
}

/** Valid test card that will be approved. */
export const VALID_CARD: TestCard = {
  number: "4111111111111111",
  expiry: "12/28",
  cvv: "123",
};

/** Test card that will be declined. */
export const DECLINED_CARD: TestCard = {
  number: "4000000000000002",
  expiry: "12/28",
  cvv: "123",
};

/** Test card with insufficient funds. */
export const INSUFFICIENT_FUNDS_CARD: TestCard = {
  number: "4000000000009995",
  expiry: "12/28",
  cvv: "123",
};

// ── Calculation Helpers ─────────────────────────────────────────────

/** Calculate expected order total from line items and optional discount. */
export function calculateExpectedTotal(
  lineItems: TestLineItem[],
  discountPct: number = 0
): number {
  const subtotal = lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const total = subtotal * (1 - discountPct / 100);
  return Math.round(total * 100) / 100;
}
