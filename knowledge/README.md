# UK company policy index

The Cloudflare Worker has a Vectorize binding called `POLICIES` for `clara-uk-policies-v1`. This is a separate collection for the fictional UK shop, Alder & Row Studio, draft 1.0. The public chat still uses its existing store rules.

[Read the source policies](../policies/uk/README.md) or [inspect the 39 input records](uk.json).

## What is stored

Each numbered section uses its section code as the vector ID. For example, RET-04 identifies the exceptions to change-of-mind returns. Cloudflare Workers AI embeds the body with `@cf/baai/bge-m3`. The index compares 1,024-dimensional vectors using cosine similarity. Each vector carries the original text, document title, section heading, file path, market, draft status and version as metadata.

## Refreshing the data

Run `python knowledge/build_uk.py` to regenerate the local snapshot. This step makes no remote writes. Compare the diff with the approved policy changes before indexing. The [batch loader](../worker/policy-index.mjs) runs in a Worker with AI and POLICIES bindings and a private progress store. Use fresh progress state for a new run. It upserts five sections per call, then checks stored IDs, body text and vector lengths. Vectorize writes take time to become searchable. Removed section IDs require explicit removal or a fresh index.

For a different policy version or embedding model, use a new index and validate it before switching consumers. Never mix UK policy records with the US demo store.

## Verification on the populated index

All 39 IDs matched the original section text and had 1,024 coordinates. For “Can I send back a shirt embroidered with my daughter's name?” the top results were EXC-01 (0.5251), RET-04 (0.5243) and CAN-03 (0.5115). The key exclusion is in RET-04. Evaluate multiple results and follow relevant policy cross-references before generating an answer. A similarity score is not a confidence percentage. The temporary loading endpoint was removed after verification.
