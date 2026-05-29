-- ============================================================
-- Order-to-Cash Data Validation Queries
-- Run against the application database to verify data integrity
-- after E2E test execution.
-- ============================================================

-- 1. Verify order totals match sum of line items
-- Flags orders where the stored total doesn't equal the calculated total.
SELECT
    o.order_id,
    o.total AS stored_total,
    SUM(li.quantity * li.unit_price) AS calculated_total,
    CASE
        WHEN o.total = SUM(li.quantity * li.unit_price) THEN 'PASS'
        ELSE 'FAIL'
    END AS validation_status
FROM orders o
JOIN line_items li ON o.order_id = li.order_id
GROUP BY o.order_id, o.total
HAVING o.total != SUM(li.quantity * li.unit_price);


-- 2. Verify discount application
-- Checks that discounted orders have the correct reduced total.
SELECT
    o.order_id,
    o.discount_pct,
    o.total AS stored_total,
    ROUND(SUM(li.quantity * li.unit_price) * (1 - o.discount_pct / 100.0), 2) AS expected_total,
    CASE
        WHEN o.total = ROUND(SUM(li.quantity * li.unit_price) * (1 - o.discount_pct / 100.0), 2) THEN 'PASS'
        ELSE 'FAIL'
    END AS validation_status
FROM orders o
JOIN line_items li ON o.order_id = li.order_id
WHERE o.discount_pct > 0
GROUP BY o.order_id, o.discount_pct, o.total;


-- 3. Payment-to-order reconciliation
-- Every paid order should have a matching payment record.
SELECT
    o.order_id,
    o.status AS order_status,
    p.payment_id,
    p.amount AS payment_amount,
    o.total AS order_total,
    CASE
        WHEN p.amount = o.total THEN 'PASS'
        WHEN p.payment_id IS NULL THEN 'MISSING PAYMENT'
        ELSE 'AMOUNT MISMATCH'
    END AS validation_status
FROM orders o
LEFT JOIN payments p ON o.order_id = p.order_id
WHERE o.status IN ('paid', 'completed');


-- 4. Refund integrity check
-- Refunded payments should have a corresponding refund record.
SELECT
    p.payment_id,
    p.status AS payment_status,
    r.refund_id,
    r.amount AS refund_amount,
    p.amount AS original_amount,
    CASE
        WHEN r.amount = p.amount THEN 'FULL REFUND - PASS'
        WHEN r.amount < p.amount THEN 'PARTIAL REFUND - PASS'
        WHEN r.refund_id IS NULL THEN 'MISSING REFUND RECORD'
        ELSE 'FAIL'
    END AS validation_status
FROM payments p
LEFT JOIN refunds r ON p.payment_id = r.payment_id
WHERE p.status = 'refunded';


-- 5. Orphan check — line items without a parent order
SELECT li.line_item_id, li.order_id, li.product_id
FROM line_items li
LEFT JOIN orders o ON li.order_id = o.order_id
WHERE o.order_id IS NULL;


-- 6. Duplicate order prevention check
-- Flags customers with multiple orders created within 1 minute (potential duplicates).
SELECT
    a.order_id AS order_a,
    b.order_id AS order_b,
    a.customer_id,
    a.created_at,
    b.created_at,
    EXTRACT(EPOCH FROM (b.created_at - a.created_at)) AS seconds_apart
FROM orders a
JOIN orders b ON a.customer_id = b.customer_id
    AND a.order_id < b.order_id
    AND ABS(EXTRACT(EPOCH FROM (b.created_at - a.created_at))) < 60;
