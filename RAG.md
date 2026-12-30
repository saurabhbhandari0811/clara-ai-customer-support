# Clara AI V1.2 · Semantic search and RAG

## What changes for a shopper?

With Try Gemini enabled, ask “What does the Canvas Tote cost?” and expand **Retrieved sources**. Compare the price with the original D1 snippet. A source is evidence that the system sent the passage to Gemini. It does not prove every generated claim follows from that passage.

## 1. Build the index

Create **clara-knowledge-v12** on the same Cloudflare account as the Worker, 1024 dimensions, cosine distance, current Vectorize V2. Keep Workers Free. If the dashboard does not offer creation, an authenticated Cloudflare environment can run:

```sh
npx wrangler vectorize create clara-knowledge-v12 --dimensions=1024 --metric=cosine
```

The index must exist before deploying the new binding. Retain the existing D1 and Gemini secret. Deploy the Worker from this revision via Workers Builds. Check that D1 has the public seed articles (a fresh install can initialize the seed by opening /orders/10200). From the repository root, initialize the public corpus once:

```sh
curl -fsS -X POST "$(cat worker-url.txt)/knowledge/initialize"
curl -fsS "$(cat worker-url.txt)/knowledge/status"
```

The endpoint accepts no user-supplied content. A Durable Object alarm processes 10 snippets per batch, then seven policies. It stops after three consecutive failures or 107 submissions. Index updates are asynchronous. Verify retrieval after submission. For a revised corpus bump the version in worker/rag.mjs, refresh the index and retire old vectors to avoid stale candidates. The first version intentionally indexes only articles 1–100 and curated guides. It does not automatically sync D1 edits.

## 2. Retrieve the evidence

Each short article is one chunk. Workers AI BGE-M3 embeds its title and body as a 1,024-number vector. Only source IDs and vectors enter Vectorize. No customer rows or order records are indexed. The same model embeds the shopper question. Two cosine searches retrieve up to three general guides and nine product candidates. Separate namespaces protect guide coverage. The Worker ranks matches, drops scores below an initial 0.48 cutoff, and requires exact normalized product names for product-specific claims. It loads the original snippets from D1 and passes up to three results to Gemini. The cutoff needs live calibration. Similarity is not a probability.

## 3. Generate and review

The model receives source text plus applicable rule context. Exact transactional order lookups still use parameterized SQL. The interface shows retrieved snippets from the Worker separately from generated prose. On failed or weak retrieval, existing rules provide context. If Gemini also fails, the browser displays its deterministic result. Search only runs after consent and shared quota checks.

## 4. Evaluate with real questions

| Question | Evidence to look for |
|---|---|
| What does the Canvas Tote cost? | Article 2, $26.00 |
| Can I send my unused purchase back three weeks later? | Returns & exchanges, 30 days and tags required |
| How soon can a parcel reach me if I pay extra? | Shipping guide, $15 and 1–2 business days |
| ¿Cuánto cuesta el envío urgente? | Shipping guide and a Spanish reply |
| What does the Moonlight Poncho cost? | No fabricated price |
| Track #10200 | Exact D1 result, no vector lookup |

Measure how often the expected passage appears in the top three, then separately grade whether the answer is supported by it. These are proposed tests, not measured accuracy. Use fictional details. Live tests consume the shared ten-attempt daily Gemini budget. Local tests use simulated vectors and model outputs.

## 5. Free-plan budget

107 × 1,024 = 109,568 stored dimensions. With two searches per request, even 310 requests per month gives 620 searches. Using Cloudflare's published formula and counting the full corpus twice gives (620 + 214) × 1,024 = 854,016 queried dimensions for this example. Actual usage depends on other indexes and account traffic. Check [Vectorize](https://developers.cloudflare.com/vectorize/platform/pricing/) and [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) separately from Google quotas.
