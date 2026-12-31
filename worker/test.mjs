import test from "node:test";
import assert from "node:assert/strict";
import { handle } from "./chat.mjs";
const request = (
  q = "track #10482",
  origin = "https://saurabhbhandari0811.github.io",
) => {
  const body = JSON.stringify(typeof q === "string" ? { q } : q);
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
      if (JSON.parse(opt.body).generationConfig.responseSchema)
        return candidate('["order_status"]');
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
  const { text, generated, provider, intents } = await res.json();
  assert.deepEqual(intents, ["order_status"]);
  assert.deepEqual(
    { text, generated, provider },
    {
      text: "In transit",
      generated: true,
      provider: "Gemini",
    },
  );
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
  assert.equal(reserveSlot(sql, "a", 0), "minute");
  for (let i = 0; i < 5; i++) assert.ok(reserveSlot(sql, "a", 60000));
  assert.equal(reserveSlot(sql, null, 60000).remaining, 40);
  for (let i = 0; i < 40; i++)
    assert.equal(reserveSlot(sql, "v" + i, 60000), true);
  assert.equal(reserveSlot(sql, "b", 60000), "daily");
  assert.equal(reserveSlot(sql, null, 60000).remaining, 0);
  assert.equal(reserveSlot(sql, null, 86400000).remaining, 50);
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
      if (JSON.parse(opt.body).generationConfig.responseSchema)
        return candidate('["order_status"]');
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
function candidate(text) {
  return Response.json({
    candidates: [{ finishReason: "STOP", content: { parts: [{ text }] } }],
  });
}
async function simulate(q, labels, budget = 2) {
  const calls = [];
  let facts;
  const res = await handle(
    request(q),
    {
      ...env,
      readOrder: async (id) => {
        calls.push(id);
        return ["Canvas Tote", "Delivered", "Delivered yesterday."];
      },
    },
    () => budget-- > 0,
    (_, opts) => {
      const body = JSON.parse(opts.body);
      if (body.generationConfig.responseSchema) {
        calls.push("classify");
        return candidate(JSON.stringify(labels));
      }
      facts = JSON.parse(body.contents[0].parts[0].text);
      calls.push("draft");
      return candidate("Example reply");
    },
  );
  return { calls, facts, status: res.status, data: await res.json() };
}
test("classification precedes D1 and supplies both sets of facts", async () => {
  const { calls, facts, data } = await simulate("Hello #10456 et les frais ?", [
    "order_status",
    "company_policy",
  ]);
  assert.deepEqual(calls, ["classify", "10456", "draft"]);
  assert.match(facts.facts, /Canvas Tote/);
  assert.match(facts.facts, /Express/);
  assert.equal(data.action, undefined);
});
test("no stale order lookup for policy, human or unrelated messages", async () => {
  for (const label of ["company_policy", "human_support", "unrelated"]) {
    const { calls, data } = await simulate(
      { q: "order #10456 cancel", oid: "10456" },
      [label],
    );
    assert.deepEqual(calls, ["classify", "draft"]);
    assert.notEqual(data.action, "Cancel order");
  }
});
test("exchange continues with a number and requires confirmation", async () => {
  const { data } = await simulate("Too small, need a larger one", [
    "exchange_item",
  ]);
  assert.ok(data.choices);
  const next = await simulate({ q: "#10456", pending: data.pending }, [
    "exchange_item",
  ]);
  assert.match(next.facts.question, /exchange_item/);
  assert.equal(next.data.action, "Request exchange");
});
test("quota permits classification only, invalid intents fail closed", async () => {
  const { data, calls } = await simulate("#10456", ["order_status"], 1);
  assert.equal(data.generated, false);
  assert.match(data.text, /Canvas Tote/);
  assert.deepEqual(calls, ["classify", "10456"]);
  assert.equal((await simulate("hello", ["invented"])).status, 502);
});
test("cancellation does not assume an earlier order", async () => {
  const { calls, data } = await simulate({ q: "Please cancel", oid: "10456" }, [
    "cancel_order",
  ]);
  assert.deepEqual(calls, ["classify", "draft"]);
  assert.ok(data.choices);
  assert.equal(data.action, undefined);
});

import { lookup } from "./store.mjs";
test("fallback answers order and policy together without a return action", () => {
  for (const q of [
    "Where is #10482 and what is your return policy?",
    "Hi, I haven't received my order #10482. Can you also tell me your refund policy?",
  ]) {
    const d = lookup({ q, actions: {} });
    assert.match(d.text, /In transit/);
    assert.match(d.text, /30 days/);
    assert.equal(d.action, undefined);
  }
  const d = lookup({
    q: "Where is my parcel and how much is express shipping?",
    actions: {},
  });
  assert.ok(d.choices);
  assert.match(d.text, /\$15/);
});
test("quota endpoint is read-only and error reasons distinguish Google and Clara", async () => {
  const r = await handle(
    new Request("https://example.org/quota"),
    { quota: () => ({ remaining: 41, limit: 50 }) },
    () => assert.fail(),
  );
  assert.equal((await r.json()).remaining, 41);
  for (const [decision, pattern] of [
    ["minute", /minute/],
    ["daily", /daily/],
    [true, /Google/],
  ]) {
    const response = await handle(
      request(),
      env,
      () => decision,
      () => new Response(null, { status: 429 }),
    );
    assert.equal(response.status, 429);
    assert.match((await response.json()).error, pattern);
  }
});

test("retrieval preserves raw Vectorize scores, rank and source without Gemini", async () => {
  const req = () =>
    new Request("https://example.org/retrieve", request("Returns?"));
  const meta = {
    market: "UK",
    version: "1.0",
    status: "draft",
    text: "policy",
    source: "policies/uk/02-returns.md",
  };
  const vector = Array(1024).fill(0.1);
  const bound = {
    AI: {
      async run(model, input) {
        assert.equal(model, "@cf/baai/bge-m3");
        assert.deepEqual(input.text, ["Returns?"]);
        return { data: [vector] };
      },
    },
    POLICIES: {
      async query(v, options) {
        assert.equal(v, vector);
        assert.deepEqual(options, { topK: 5, returnMetadata: "all" });
        return {
          matches: [
            { id: "RET-04", score: 0.5242725, metadata: meta },
            { id: "RET-01", score: 0.3, metadata: meta },
          ],
        };
      },
    },
  };
  const result = await (await handle(req(), bound, () => true)).json();
  assert.deepEqual(
    result.hits.map((h) => [h.rank, h.id, h.score]),
    [
      [1, "RET-04", 0.5242725],
      [2, "RET-01", 0.3],
    ],
  );
  assert.equal(result.hits[0].source, meta.source);
  assert.equal((await handle(req(), {}, () => "minute")).status, 429);
  assert.equal((await handle(req(), {}, () => true)).status, 503);
});

import { rerank } from "./retrieve.mjs";
test("cross-encoder maps scores to original positions and preserves raw order", async () => {
  const hits = ["a", "b"].map((text, i) => ({
    rank: i + 1,
    text,
    topic: "Topic",
    document: "Policy",
  }));
  const ai = {
    run: async (_, args) => {
      assert.equal(args.contexts[1].text, "Policy\nTopic\nb");
      return {
        response: [
          { id: 1, score: 0.9 },
          { id: 0, score: 0.3 },
        ],
      };
    },
  };
  assert.ok(await rerank("q", hits, ai));
  assert.deepEqual(
    hits.map((h) => [h.rank, h.newRank, h.relevance]),
    [
      [1, 2, 0.3],
      [2, 1, 0.9],
    ],
  );
});
test("partial, duplicate or failed reranking retains original results", async () => {
  for (const response of [
    [],
    [
      { id: 1, score: 1 },
      { id: 1, score: 0 },
    ],
    null,
  ]) {
    const hits = [{ text: "one" }, { text: "two" }];
    assert.equal(
      await rerank("q", hits, {
        run: async () => {
          if (!response) throw Error();
          return { response };
        },
      }),
      null,
    );
    assert.ok(hits.every((h) => !h.newRank));
  }
});
import { combine } from "./retrieve.mjs";
test("title bonus only applies to a single recognised subject", () => {
  for (const [question, first] of [
    ["What does shipping cost?", 2],
    ["Are delivery fees refunded?", 1],
    ["Is this allowed?", 1],
  ]) {
    const pair = [
      "Refunds and payment adjustments",
      "Delivery and missing parcels",
    ].map((document, i) => ({ document, rank: i + 1, newRank: i + 1 }));
    combine(question, pair);
    assert.equal(pair[0].newRank, first);
    assert.equal(pair[0].modelRank, 1);
  }
});
import { ground } from "./ground.mjs";
test("grounding requires a quote from the exact cited section", async () => {
  const hits = [
    { id: "RET-01", text: "Return within 14 days.", rank: 1, newRank: 2 },
    { id: "RET-02", text: "Check the tags.", rank: 2, newRank: 1 },
  ];
  const claim = { claim: "Check tags", id: "RET-02", quote: "Check the tags." };
  const run = (rows) =>
    ground("q", hits, async (body) => {
      assert.equal(
        JSON.parse(body.contents[0].parts[0].text).sections[0].id,
        "RET-02",
      );
      return JSON.stringify(rows);
    });
  assert.deepEqual(await run([claim]), [claim]);
  assert.deepEqual(await run([]), []);
  for (const id of ["RET-01", "FAKE"])
    assert.equal(await run([{ ...claim, id }]), null);
  assert.equal(await run([{ ...claim, quote: "Unlimited returns." }]), null);
});
test("lab only sends retrieved facts to Gemini on opt-in and preserves hits on quota denial", async () => {
  const envLab = {
    ...env,
    AI: { run: async () => ({ data: [Array(1024).fill(0.1)] }) },
    POLICIES: {
      query: async () => ({
        matches: [
          {
            id: "SHP-01",
            score: 0.5,
            metadata: {
              text: "We deliver within the UK.",
              market: "UK",
              version: "1.0",
              status: "draft",
            },
          },
        ],
      }),
    },
  };
  for (const answer of [false, true]) {
    const req = new Request(
      "https://example.org/retrieve",
      request({ q: "Shipping?", answer }),
    );
    const calls = [];
    const response = await handle(
      req,
      envLab,
      (usage) => {
        calls.push(usage);
        return usage === "search" ? true : "daily";
      },
      () => assert.fail(),
    );
    const data = await response.json();
    assert.deepEqual(calls, answer ? ["search", "gemini"] : ["search"]);
    assert.equal(data.hits[0].id, "SHP-01");
    assert.equal(Boolean(data.answerError), answer);
  }
});
test("intact seal evidence alone cannot authorise an English return", async () => {
  const text = "Opening the outer parcel is fine.";
  const result = await ground(
    "The seal is intact",
    [{ id: "RET-04", text }],
    async () =>
      JSON.stringify([
        {
          claim: "Earrings are eligible for return.",
          id: "RET-04",
          quote: text,
        },
      ]),
  );
  assert.deepEqual(result, []);
});
