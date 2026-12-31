import rows from "../knowledge/uk.json";
const model = "@cf/baai/bge-m3";
const question = "Can I send back a shirt embroidered with my daughter's name?";
async function embed(env, text) {
  const { data } = await env.AI.run(model, { text });
  if (
    data.length !== text.length ||
    !data.every(
      (x) => x.length === 1024 && x.every(Number.isFinite) && x.some(Boolean),
    )
  )
    throw Error("Invalid embeddings");
  return data;
}
export async function loadPolicies(env, store) {
  const offset = (await store.get("offset")) || 0;
  const batch = rows.slice(offset, offset + 5);
  if (batch.length) {
    const data = await embed(
      env,
      batch.map((r) => r.text),
    );
    await env.POLICIES.upsert(
      batch.map(({ id, ...metadata }, i) => ({
        id,
        metadata,
        values: data[i],
      })),
    );
    await store.put("offset", offset + batch.length);
    return { submitted: offset + batch.length };
  }
  const saved = [];
  for (let i = 0; i < rows.length; i += 20)
    saved.push(
      ...(await env.POLICIES.getByIds(rows.slice(i, i + 20).map((r) => r.id))),
    );
  const verified = rows.filter((r) =>
    saved.some(
      (x) =>
        x.id === r.id && x.metadata.text === r.text && x.values.length === 1024,
    ),
  ).length;
  if (verified < rows.length) return { verified };
  const [vector] = await embed(env, [question]);
  const { matches } = await env.POLICIES.query(vector, {
    topK: 3,
    returnMetadata: "all",
  });
  const result = {
    verified,
    question,
    hits: matches.map((m) => [m.id, m.metadata.topic, m.score]),
  };
  await store.put("result", result);
  return result;
}
