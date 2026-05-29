/**
 * Test data generators for consistent, readable test setup.
 */

let counter = 0;

function nextId(prefix: string): string {
  counter++;
  return `${prefix}-${String(counter).padStart(4, "0")}`;
}

export function resetTestData(): void {
  counter = 0;
}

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

export interface TestCard {
  number: string;
  expiry: string;
  cvv: string;
}

export const VALID_CARD: TestCard = { number: "4111111111111111", expiry: "12/28", cvv: "123" };
export const DECLINED_CARD: TestCard = { number: "4000000000000002", expiry: "12/28", cvv: "123" };

export function calculateExpectedTotal(lineItems: TestLineItem[], discountPct: number = 0): number {
  const subtotal = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  return Math.round(subtotal * (1 - discountPct / 100) * 100) / 100;
}
