import { Client, type QueryResult } from "pg";

/**
 * Database connection utility for running SQL validation queries
 * against the application database after E2E test execution.
 *
 * Requires: npm install pg @types/pg
 */
export class DatabaseConnection {
  private client: Client;

  constructor() {
    this.client = new Client({
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "5432"),
      database: process.env.DB_NAME || "otc_test",
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
    });
  }

  /** Open the database connection. */
  async connect(): Promise<void> {
    await this.client.connect();
  }

  /** Execute a raw SQL query with optional parameters. */
  async query(sql: string, params?: unknown[]): Promise<QueryResult> {
    return this.client.query(sql, params);
  }

  /** Verify order totals match the sum of their line items. */
  async validateOrderTotals(): Promise<{ passed: boolean; failures: unknown[] }> {
    const result = await this.query(`
      SELECT o.order_id, o.total AS stored_total,
             SUM(li.quantity * li.unit_price) AS calculated_total
      FROM orders o
      JOIN line_items li ON o.order_id = li.order_id
      GROUP BY o.order_id, o.total
      HAVING o.total != SUM(li.quantity * li.unit_price)
    `);
    return { passed: result.rows.length === 0, failures: result.rows };
  }

  /** Verify every paid order has a matching payment record. */
  async validatePaymentReconciliation(): Promise<{ passed: boolean; failures: unknown[] }> {
    const result = await this.query(`
      SELECT o.order_id, o.status, o.total
      FROM orders o
      LEFT JOIN payments p ON o.order_id = p.order_id
      WHERE o.status IN ('paid', 'completed') AND p.payment_id IS NULL
    `);
    return { passed: result.rows.length === 0, failures: result.rows };
  }

  /** Check for orphaned line items without a parent order. */
  async validateNoOrphanLineItems(): Promise<{ passed: boolean; failures: unknown[] }> {
    const result = await this.query(`
      SELECT li.line_item_id, li.order_id
      FROM line_items li
      LEFT JOIN orders o ON li.order_id = o.order_id
      WHERE o.order_id IS NULL
    `);
    return { passed: result.rows.length === 0, failures: result.rows };
  }

  /** Close the database connection. */
  async disconnect(): Promise<void> {
    await this.client.end();
  }
}
