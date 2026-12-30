-- Fictional data for the public portfolio demo. Each statement runs in one D1 batch.
CREATE TABLE IF NOT EXISTS customers(id INTEGER PRIMARY KEY, label TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, price_cents INTEGER NOT NULL CHECK(price_cents>0));
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), status TEXT NOT NULL CHECK(status IN ('In transit','Delivered','Processing')), detail TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS order_items(order_id INTEGER NOT NULL REFERENCES orders(id), product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL CHECK(quantity>0), PRIMARY KEY(order_id, product_id));
CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), topic TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS return_requests(id INTEGER PRIMARY KEY, order_id INTEGER UNIQUE NOT NULL REFERENCES orders(id), reason TEXT NOT NULL, status TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS knowledge_articles(id INTEGER PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS clara_version(version INTEGER PRIMARY KEY);
WITH RECURSIVE nums(n) AS (VALUES(1) UNION ALL SELECT n+1 FROM nums WHERE n<100)
INSERT OR IGNORE INTO customers SELECT n,printf('Demo shopper %03d',n) FROM nums;
WITH RECURSIVE nums(n) AS (VALUES(1) UNION ALL SELECT n+1 FROM nums WHERE n<50)
INSERT OR IGNORE INTO products SELECT n,CASE n WHEN 1 THEN 'Everyday Tee' WHEN 2 THEN 'Canvas Tote' ELSE
 CASE (n-3)/8 WHEN 0 THEN 'Coastal' WHEN 1 THEN 'Alpine' WHEN 2 THEN 'Urban' WHEN 3 THEN 'Trail' WHEN 4 THEN 'Linen' ELSE 'Studio' END || ' ' ||
 CASE (n-3)%8 WHEN 0 THEN 'Hoodie' WHEN 1 THEN 'Cap' WHEN 2 THEN 'Socks' WHEN 3 THEN 'Backpack' WHEN 4 THEN 'Scarf' WHEN 5 THEN 'Shirt' WHEN 6 THEN 'Jacket' ELSE 'Shorts' END END,1200+((n*7)%55)*100 FROM nums;
WITH RECURSIVE nums(n) AS (VALUES(10002) UNION ALL SELECT n+1 FROM nums WHERE n<10501),
states AS (SELECT n,CASE n WHEN 10482 THEN 0 WHEN 10456 THEN 1 WHEN 10501 THEN 2 ELSE n%3 END AS s FROM nums)
INSERT OR IGNORE INTO orders SELECT n,1+(n%100),CASE s WHEN 0 THEN 'In transit' WHEN 1 THEN 'Delivered' ELSE 'Processing' END,
 CASE s WHEN 0 THEN 'Expected in two business days.' WHEN 1 THEN 'Delivered 6 days ago.' ELSE 'Dispatch expected tomorrow.' END FROM states;
WITH slots(k) AS (VALUES(0),(1),(2))
INSERT OR IGNORE INTO order_items SELECT id, CASE id WHEN 10456 THEN 2 WHEN 10482 THEN 1 WHEN 10501 THEN 1 ELSE 1+(id+13*k)%50 END,1
 FROM orders CROSS JOIN slots WHERE id BETWEEN 10002 AND 10501 AND (k=0 OR (k=1 AND id NOT IN (10456,10482,10501)) OR (k=2 AND id<=10004));
INSERT OR IGNORE INTO tickets SELECT id-10001,id,CASE id%2 WHEN 0 THEN 'Shipping' ELSE 'Product care' END FROM orders WHERE id BETWEEN 10002 AND 10101;
INSERT OR IGNORE INTO return_requests SELECT id,id,'Changed mind','Closed without return' FROM orders WHERE status='Delivered' ORDER BY id LIMIT 50;
INSERT OR IGNORE INTO knowledge_articles SELECT id,name || ' price',printf('%s costs $%.2f.',name,price_cents/100.0) FROM products;
INSERT OR IGNORE INTO knowledge_articles SELECT id+50,name || ' returns',name || ' follows the standard 30-day return policy for unused items with tags.' FROM products;
INSERT OR IGNORE INTO clara_version VALUES(1);
