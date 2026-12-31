const dailyLimit = 50;
export function reserveSlot(db, visitor, now = Date.now()) {
  const minute = Math.floor(now / 60000);
  const day = Math.floor(minute / 1440);
  db.exec(
    "CREATE TABLE IF NOT EXISTS counts (id TEXT PRIMARY KEY, period INTEGER, n INTEGER)",
  );
  const count = (id, period) =>
    db
      .exec("SELECT n FROM counts WHERE id=? AND period=?", id, period)
      .toArray()[0]?.n || 0;
  const remaining = Math.max(0, dailyLimit - count("total", day));
  if (visitor === null)
    return { remaining, limit: dailyLimit, resetAt: (day + 1) * 86400000 };
  if (!remaining) return "daily";
  if (count(visitor, minute) >= 5) return "minute";
  db.exec("DELETE FROM counts WHERE id!='total' AND period<>?", minute);
  for (const [id, period] of [
    ["total", day],
    [visitor, minute],
  ]) {
    db.exec(
      "INSERT OR REPLACE INTO counts VALUES(?,?,?)",
      id,
      period,
      count(id, period) + 1,
    );
  }
  return true;
}
