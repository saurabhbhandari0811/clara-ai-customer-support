// Keep hits in native order so the two stages can be compared.
export async function retrieve(q, env, reply) {
  try {
    const model = "@cf/baai/bge-m3";
    const { data } = await env.AI.run(model, { text: [q] });
    const vector = data[0];
    if (
      vector.length !== 1024 ||
      !vector.every(Number.isFinite) ||
      !vector.some(Boolean)
    )
      return reply(502);
    const { matches } = await env.POLICIES.query(vector, {
      topK: 5,
      returnMetadata: "all",
    });
    const hits = matches.map(({ id, score, metadata }, i) => {
      const { topic, document, text, source, market, version, status } =
        metadata;
      if (
        market !== "UK" ||
        version !== "1.0" ||
        status !== "draft" ||
        !text ||
        !Number.isFinite(score)
      )
        throw Error("Unexpected result");
      return { rank: i + 1, id, score, topic, document, text, source };
    });
    const reranker = await rerank(q, hits, env.AI);
    return reply(200, { model, dimensions: vector.length, hits, reranker });
  } catch {
    return reply(503);
  }
}

export async function rerank(query, hits, ai) {
  if (!hits.length) return null;
  const model = "@cf/baai/bge-reranker-base";
  let timer;
  try {
    const contexts = hits.map((h) => ({
      text: [h.document, h.topic, h.text].join("\n"),
    }));
    const { response } = await Promise.race([
      ai.run(model, { query, contexts, top_k: hits.length }),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error("timeout")), 6500);
      }),
    ]);
    if (
      !Array.isArray(response) ||
      response.length !== hits.length ||
      new Set(response.map((x) => x.id)).size !== hits.length ||
      response.some(
        (x) =>
          !Number.isInteger(x.id) || !hits[x.id] || !Number.isFinite(x.score),
      )
    )
      return null;
    response
      .sort((a, b) => b.score - a.score || a.id - b.id)
      .forEach(({ id, score }, index) => {
        hits[id].relevance = score;
        hits[id].newRank = index + 1;
      });
    return model;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
