# Enable Gemini with Workers Free

The storefront stays on GitHub Pages. The optional Worker runs only the Gemini integration and a SQLite-backed Durable Object for usage limits. Without worker-url.txt the published demo stays local.

1. Sign up at [Cloudflare](https://dash.cloudflare.com/sign-up), verify email and keep Workers Free. No custom domain is needed. Stop if asked for payment or a paid upgrade.
2. In [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) choose Create application → GitHub. Grant access only to the Clara repository. Select the Worker deployment option, main branch, name **clara-ai-customer-support**, root directory, no build command and deploy command `npx wrangler deploy`. Save and deploy. Use only trusted production commits. Disable non-production builds if offered.
3. Visit the generated workers.dev URL. A JSON response with configured false means the Worker is deployed without a key. Check the Worker has the LIMITS binding.
4. Use a dedicated [Gemini API key](https://aistudio.google.com/apikey) on a Free Tier project with billing disabled. In the Worker settings under Variables and Secrets add a **Secret** named GEMINI_API_KEY. Paste the value there only and deploy. Never put it in Git, a build variable, a URL or chat. The root URL should now return configured true. This checks presence only.
5. Give Codex the public workers.dev URL only. Save that origin in worker-url.txt, run python build_demo.py and commit the URL and docs/index.html. After Pages publishes, select Try Gemini and ask a fictional shipping question. Check for Gemini · AI reply. Visitors may decline and use store rules instead.
6. To stop Gemini immediately remove the Worker secret and deploy. To revert the interface remove worker-url.txt, rebuild and publish.

## Limits and privacy

Five attempts per IP per minute and ten globally per UTC day, including failed upstream calls. The IP is hashed with the current minute. Only short-lived bucket identifiers and counts are stored in the limiter. Browser origin checks do not authenticate clients. Shared quotas can be exhausted. Do not use real customer information. Google may use free-tier content to improve its products. Review [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing) before use.

For a fork change the permitted origin in worker/chat.mjs. Test with Node 24 using node --test worker/test.mjs. Regenerate the shared lookup after policy changes with python build_demo.py.
