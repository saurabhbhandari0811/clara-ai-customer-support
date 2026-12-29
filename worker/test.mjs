import test from "node:test";
import assert from "node:assert/strict";
import { handle } from "./chat.mjs";
const request = (
  q = "track #10482",
  origin = "https://saurabhbhandari0811.github.io",
) => {
  const body = JSON.stringify({ q });
  return new Request("https://example.org/chat", {
    method: "POST",
    body,
    headers: {
      origin,
      "content-type": "application/json",
      "content-length": String(Buffer.byteLength(body)),
    },
  });
};
const env = { GEMINI_API_KEY: "dummy-secret" };
test("validation and quota block upstream calls", async () => {
  const deny = () => false;
  assert.equal((await handle(request(), {}, deny)).status, 503);
  assert.equal(
    (await handle(request("track", "https://example.org"), env, deny)).status,
    403,
  );
  assert.equal((await handle(request("a".repeat(501)), env, deny)).status, 400);
  assert.equal((await handle(request(), env, deny)).status, 429);
});
test("store facts reach Gemini and secret stays out of the response", async () => {
  let checked = false;
  const res = await handle(
    request(),
    env,
    () => true,
    (url, opt) => {
      assert.match(opt.body, /In transit/);
      assert.equal(opt.headers["x-goog-api-key"], env.GEMINI_API_KEY);
      checked = true;
      return Response.json({
        candidates: [
          {
            finishReason: "STOP",
            content: { parts: [{ text: "In transit" }] },
          },
        ],
      });
    },
  );
  assert.ok(checked);
  assert.deepEqual(await res.json(), {
    text: "In transit",
    generated: true,
    provider: "Gemini",
  });
});
import { DatabaseSync } from "node:sqlite";
import { reserveSlot } from "./limits.mjs";
test("per-minute and UTC daily limits reset independently", () => {
  const db = new DatabaseSync(":memory:");
  const sql = {
    exec(query, ...args) {
      const rows = db.prepare(query).all(...args);
      return { toArray: () => rows };
    },
  };
  for (let i = 0; i < 5; i++) assert.ok(reserveSlot(sql, "a", 0));
  assert.equal(reserveSlot(sql, "a", 0), false);
  for (let i = 0; i < 5; i++) assert.ok(reserveSlot(sql, "a", 60000));
  assert.equal(reserveSlot(sql, "b", 60000), false);
  assert.ok(reserveSlot(sql, "b", 86400000));
  db.close();
});
