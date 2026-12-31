// Return native Vectorize ranks, without generation, filtering by score or reranking.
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
    return reply(200, { model, dimensions: vector.length, hits });
  } catch {
    return reply(503);
  }
}
