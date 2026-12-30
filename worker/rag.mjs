import { policies } from "./store.mjs";

const model = "@cf/baai/bge-m3";
const guides = policies.map(([title, , body], i) => ({
  id: "guide-" + i,
  title,
  body,
}));
export const total = 100 + guides.length;
export const version = "v12-1";
const prefix = version + ":";
const normalized = (s) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

async function embed(ai, text) {
  const { data } = await ai.run(model, { text });
  if (
    data?.length !== text.length ||
    data.some((v) => v.length !== 1024 || !v.every(Number.isFinite))
  )
    throw Error("embedding dimensions");
  return data;
}

// Only the 100 reviewed sample snippets and published store guides may enter Vectorize.
export async function indexBatch(env, offset) {
  let docs;
  if (offset < 100) {
    const { results } = await env.CLARA_DB.prepare(
      "SELECT id,title,body FROM knowledge_articles WHERE id BETWEEN ? AND ? ORDER BY id",
    )
      .bind(offset + 1, offset + 10)
      .all();
    if (results.length !== 10) throw Error("missing articles");
    docs = results;
  } else docs = guides;
  const vectors = await embed(
    env.AI,
    docs.map((d) => d.title + "\n" + d.body),
  );
  await env.KNOWLEDGE.upsert(
    docs.map((d, i) => ({
      id: prefix + d.id,
      values: vectors[i],
      namespace: offset < 100 ? "products" : "guides",
    })),
  );
  return offset + docs.length;
}

export async function retrieve(env, q) {
  const [vector] = await embed(env.AI, [q]);
  // Keep the 50 near-identical product returns from crowding out general policies.
  const groups = await Promise.all(
    ["guides", "products"].map((namespace) =>
      env.KNOWLEDGE.query(vector, {
        namespace,
        topK: namespace === "guides" ? 3 : 9,
        returnValues: false,
        returnMetadata: "none",
      }),
    ),
  );
  const matches = groups
    .flatMap((group) => group.matches)
    .sort((a, b) => b.score - a.score)
    .filter((m, i, all) => all.findIndex((x) => x.id === m.id) === i);
  const candidates = matches
    .filter((m) => m.id.startsWith(prefix) && m.score >= 0.48)
    .map((m) => ({ id: m.id.slice(prefix.length), score: m.score }));
  const ids = candidates
    .map((c) => Number(c.id))
    .filter((i) => Number.isInteger(i) && i >= 1 && i <= 100);
  const rows = ids.length
    ? (
        await env.CLARA_DB.prepare(
          "SELECT id,title,body FROM knowledge_articles WHERE id IN (" +
            ids.map(() => "?").join(",") +
            ")",
        )
          .bind(...ids)
          .all()
      ).results
    : [];
  const sources = [];
  for (const match of candidates) {
    const doc =
      guides.find((g) => g.id === match.id) ||
      rows.find((r) => String(r.id) === match.id);
    if (!doc) continue;
    // Similar-looking product names must never substitute for the requested SKU.
    if (typeof doc.id === "number") {
      const name = normalized(doc.title.replace(/ (price|returns)$/, ""));
      if (!(" " + normalized(q) + " ").includes(" " + name + " ")) continue;
    }
    sources.push({ id: String(doc.id), title: doc.title, body: doc.body });
    if (sources.length === 3) break;
  }
  return sources;
}
