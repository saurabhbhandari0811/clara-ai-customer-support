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
test("D1 facts are used for Gemini and customer fields stay private", async () => {
  const bound = {
    ...env,
    readOrder: async (id) =>
      id === "10200"
        ? [
            "Everyday Tee, Alpine Backpack",
            "In transit",
            "Expected in two business days.",
          ]
        : null,
  };
  const res = await handle(
    request("track #10200"),
    bound,
    () => true,
    (_, opt) => {
      assert.match(opt.body, /Alpine Backpack/);
      return Response.json({
        candidates: [
          {
            finishReason: "STOP",
            content: { parts: [{ text: "On its way." }] },
          },
        ],
      });
    },
  );
  assert.equal(res.status, 200);
  const get = (id) =>
    handle(new Request("https://example.org/orders/" + id), bound, () => false);
  assert.deepEqual(Object.keys(await (await get("10200")).json()), [
    "order",
    "source",
  ]);
  assert.equal((await get("99999")).status, 404);
});

test("intent lab classifies without order reads or chat generation", async () => {
  const run = async (q, labels, allowed = true) => {
    const req = request(q);
    let calls = 0;
    const res = await handle(
      new Request("https://example.org/intent", req),
      {
        ...env,
        readOrder: () => {
          throw Error("unexpected read");
        },
      },
      () => allowed,
      async (_, opts) => {
        calls++;
        const body = JSON.parse(opts.body);
        assert.equal(body.contents[0].parts[0].text, q);
        assert.equal(
          body.generationConfig.responseMimeType,
          "application/json",
        );
        return Response.json({
          candidates: [
            {
              finishReason: "STOP",
              content: { parts: [{ text: JSON.stringify(labels) }] },
            },
          ],
        });
      },
    );
    assert.equal(calls, allowed ? 1 : 0);
    return res;
  };
  assert.deepEqual(
    await (
      await run("मेरा ऑर्डर #10482 कहाँ है? Return policy?", [
        "order_status",
        "company_policy",
      ])
    ).json(),
    {
      provider: "Gemini",
      orders: ["10482"],
      intents: ["order_status", "company_policy"],
      missing: [],
    },
  );
  assert.deepEqual(
    (await (await run("cancel my order", ["cancel_order"])).json()).missing,
    ["order number"],
  );
  assert.equal((await run("hello", ["execute_sql"])).status, 502);
  assert.equal((await run("hello", ["greeting"], false)).status, 429);
});
