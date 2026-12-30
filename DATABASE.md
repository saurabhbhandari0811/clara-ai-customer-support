# Clara AI V1.1 · Explore Cloudflare D1

The public shop is fictional. Only order lookups use the D1 data in this release. Gemini is optional. Local Python examples still use the three original orders.

## 1. Read a record

Try **Track #10200**. Look for the **Cloudflare D1** label. The browser sends the order number to the Worker. The Worker reads D1 using its CLARA_DB binding (a private connection supplied by Cloudflare). The order endpoint returns products, shipping status and delivery detail. No Gemini call is needed. If D1 is unavailable, the three original examples can still work locally.

## 2. Understand the tables

The [schema](worker/schema.sql) defines how the data is organized. A row represents one record. A column records one attribute. A primary key uniquely identifies a row. A foreign key links it to a row in another table.

| Table | Rows | Represents |
|---|---:|---|
| customers | 100 | Fictional shoppers with no contact details |
| products | 50 | Catalog entries with prices stored as whole cents |
| orders | 500 | Order numbers 10002 through 10501 and shipping details |
| order_items | 1,000 | Which products are in each order |
| tickets | 100 | Practice support cases |
| return_requests | 50 | Historical examples |
| knowledge_articles | 100 | Practice price and return snippets |

The last three tables are for SQL exercises. Policy matching still uses store rules. The schema version table is internal. Public chat actions remain simulated per tab. No visitor can update shared order data through these routes.

## 3. Try SQL in Cloudflare

In Workers & Pages, select clara-ai-customer-support, then find the D1 database under Bindings. Open that database's Console. Run these read-only queries one at a time.

Count orders by shipping status. GROUP BY puts rows with the same status together.

```sql
SELECT status, COUNT(*) AS orders
FROM orders GROUP BY status ORDER BY status;
```

Trace the products in one order. JOIN matches keys across tables. WHERE selects a single order. The primary keys let SQLite locate these rows without reading the full catalog.

```sql
SELECT o.id, o.status, p.name, i.quantity
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
JOIN products AS p ON p.id = i.product_id
WHERE o.id = 10200 ORDER BY p.id;
```

Try changing 10200 to 10456. You should see only the Canvas Tote.

## 4. Deployment and boundaries

Wrangler requests a D1 binding through automatic provisioning. The first valid lookup runs a fixed, idempotent SQL batch if the version marker is missing. Repeated initialization preserves existing rows. Future schema changes need a new migration. Test with python -m unittest and node --test worker/test.mjs. Run npx wrangler dev --local to use local storage, then request /orders/10200.

The Worker uses a bound SQL parameter for the order number. Visitors can read any sample order by design. Do not load real data without authentication, ownership checks and a privacy review. Gemini receives retrieved facts only after opt-in. The separate Durable Object continues to enforce AI limits. D1 counts rows read and written, including index writes. Check [pricing](https://developers.cloudflare.com/d1/platform/pricing/) and [limits](https://developers.cloudflare.com/d1/platform/limits/).
