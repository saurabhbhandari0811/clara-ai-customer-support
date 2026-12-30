const query = `SELECT o.status,o.detail,p.name,i.quantity
 FROM orders o JOIN order_items i ON i.order_id=o.id
 JOIN products p ON p.id=i.product_id
 WHERE o.id=? ORDER BY i.product_id`;
let initialized = false;
async function initialize(db, schema) {
  try {
    if (
      await db
        .prepare("SELECT version FROM clara_version WHERE version=1")
        .first()
    )
      return;
  } catch (e) {
    if (!String(e).includes("no such table")) throw e;
  }
  const statements = schema
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  await db.batch(statements.map((s) => db.prepare(s)));
}
export async function findOrder(db, id, schema) {
  if (!/^10\d{3}$/.test(id) || Number(id) < 10002 || Number(id) > 10501)
    return null;
  if (!initialized) {
    await initialize(db, schema);
    initialized = true;
  }
  const { results } = await db.prepare(query).bind(Number(id)).all();
  if (!results.length) return null;
  return [
    results
      .map((r) => (r.quantity > 1 ? r.quantity + " × " + r.name : r.name))
      .join(", "),
    results[0].status,
    results[0].detail,
  ];
}
