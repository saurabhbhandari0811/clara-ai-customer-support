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

import { indexBatch, retrieve, version, total } from "./rag.mjs";
import { readFileSync } from "node:fs";
function fixture() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  const vectors = new Map();
  return {
    ...env,
    CLARA_DB: {
      prepare(sql) {
        return {
          bind(...args) {
            return {
              all() {
                return { results: db.prepare(sql).all(...args) };
              },
            };
          },
        };
      },
    },
    AI: {
      run(_, { text }) {
        return { data: text.map(() => Array(1024).fill(0.1)) };
      },
    },
    KNOWLEDGE: {
      async upsert(rows) {
        for (const row of rows) vectors.set(row.id, row.values);
      },
      query() {
        return {
          matches: [
            ["old:1", 1],
            [version + ":1", 0.93],
            [version + ":2", 0.88],
            [version + ":guide-1", 0.13],
          ].map(([id, score]) => ({ id, score })),
        };
      },
    },
    vectors,
  };
}
test("indexing reads only approved documents and upserts stable IDs", async () => {
  const f = fixture();
  for (let i = 0; i < total;) i = await indexBatch(f, i);
  await indexBatch(f, 0);
  assert.equal(f.vectors.size, 107);
  assert.equal(f.vectors.get(version + ":2").length, 1024);
  f.AI.run = () => ({ data: [[1]] });
  await assert.rejects(indexBatch(f, 0), /dimensions/);
});
test("wrong product, stale IDs and weak hits are excluded from grounding", async () => {
  const f = fixture();
  const q = "What does the Canvas Tote cost?";
  const docs = await retrieve(f, q);
  assert.deepEqual(
    docs.map((x) => x.id),
    ["2"],
  );
  const r = await handle(
    request(q),
    f,
    () => true,
    (_, opts) => {
      assert.match(opts.body, /Canvas Tote costs/);
      assert.doesNotMatch(opts.body, /Everyday Tee costs/);
      return Response.json({
        candidates: [
          {
            finishReason: "STOP",
            content: { parts: [{ text: "Test reply" }] },
          },
        ],
      });
    },
  );
  const result = await r.json();
  assert.equal(result.retrieval, "vectorize");
  assert.deepEqual(result.sources, docs);
});
test("semantic policy hit with no keyword and no matching SKU", async () => {
  const f = fixture();
  f.KNOWLEDGE.query = () => ({
    matches: [{ id: version + ":guide-1", score: 0.78 }],
  });
  assert.equal(
    (await retrieve(f, "It doesn't suit me. Can I get my money back?"))[0]
      .title,
    "Returns & exchanges",
  );
});
test("search outage falls back to rules, and order tracking skips embeddings", async () => {
  const f = fixture();
  let calls = 0;
  f.AI.run = () => {
    calls++;
    throw Error("offline");
  };
  const send = () =>
    Response.json({
      candidates: [
        { finishReason: "STOP", content: { parts: [{ text: "Test reply" }] } },
      ],
    });
  const result = await (
    await handle(request("Can you ship?"), f, () => true, send)
  ).json();
  assert.equal(result.retrieval, "unavailable");
  assert.deepEqual(result.sources, []);
  await handle(request(), f, () => true, send);
  assert.equal(calls, 1);
});
