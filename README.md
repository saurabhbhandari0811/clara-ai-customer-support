# Clara AI

**[Launch Clara AI →](https://saurabhbhandari0811.github.io/clara-ai-customer-support/)** · Free demo · No sign-in or API key required
[Open Knowledge Retrieval Lab](https://saurabhbhandari0811.github.io/clara-ai-customer-support/retrieval.html) · Compare the five closest UK draft sections in Vectorize, BGE and hybrid order. Search uses no Gemini calls. Select **Generate a cited answer with Gemini** to send the question and the five sections to Gemini. Each claim has an expandable source. The Worker verifies the quoted text and section ID. Users should still check the interpretation.


Track a sample order, check return eligibility or ask about shipping. Try “Where is order #10482?” or “मेरे ऑर्डर #10482 की स्थिति क्या है?”

![Clara AI home screen with shortcuts for tracking, returns, shipping and human support](docs/clara.png)

**V1.1 · [Explore the Cloudflare D1 database](DATABASE.md)** — Try “Track #10200” to look up a two-item order without using Gemini. Only use fictional order numbers.

## Try the browser demo

[Launch the demo](https://saurabhbhandari0811.github.io/clara-ai-customer-support/) and select **Track my order** → **#10482**. Order numbers are sent to the Worker for D1 lookup. Policy rules run locally by default.

Choose **Try Gemini** to opt in. Questions and sample order details then go through a [Cloudflare Worker](CLOUDFLARE.md) to Google. Use fictional data only. Google may use free-tier messages to improve its products. Visitors never need to enter a key. Look for **Gemini · AI reply** to confirm generation. If the secret is missing, the service is unavailable or the shared quota runs out, Clara shows **Store rules** instead.

## How the live app works

![Clara AI architecture showing GitHub Pages, the Cloudflare Worker, Google Gemini, API key protection, usage limits and the deployment workflow](Clara-AI-Architecture.png)

[View the full-size diagram](Clara-AI-Architecture.png)

When you ask about order **#10482**, the browser asks the Cloudflare Worker to look up its status in D1. With **Try Gemini** enabled, the Worker calls the same classifier as Intent Lab. It uses the detected intents to select store policies, product information or an order lookup in D1. The source line shows the detected intents and whether D1 supplied a record. Each full response uses two Gemini calls from the shared allowance of 50 per UTC day. Check remaining Clara calls in ⓘ → Intent Lab. Google limits apply independently. If only classification succeeds, Clara displays the selected store facts. If classification fails, the original rule-based chat remains available. Gemini drafts a reply in your language. The Worker keeps the API key out of the browser.

The bottom row shows how updates reach you. GitHub stores code changes made with Codex, GitHub Actions runs tests, and GitHub Pages and Cloudflare Workers Builds publish the interface and backend.

## Run locally

Use Python 3.10 or newer. The app uses the Python standard library and a browser. No dependencies or API key are required for the demo.

```sh
python3 server.py
```

Open [localhost on port 3000](http://127.0.0.1:3000). On Windows, use `py server.py`. Stop the server with Ctrl+C.

## Take a two-minute tour

| Try this | What to look for |
| --- | --- |
| मेरे ऑर्डर #10482 की स्थिति क्या है? | The Everyday Tee is in transit. A Hindi status is available even without a model. |
| Start a return, then choose #10456 | The Canvas Tote was delivered six days ago. Review the conditions and confirm the simulated request. |
| Cancel #10501 | The order is still processing. Compare the available action with #10482. |
| Talk to a human | Confirmation saves a transcript in this browser tab. No ticket leaves the app. |

**New chat** clears the conversation and keeps simulated changes. Close the tab to reset the demo.

## Try generative AI locally

Choose **Connect AI**, select a provider, enter a key in the dialog and choose **Test & connect**. The test sends a shipping question. Ask for the return policy as a short poem in Hindi and check the reply label.

- [Google AI Studio](https://aistudio.google.com/apikey) offers Gemini 3.1 Flash-Lite subject to project eligibility, region and quotas. Free-tier content may be used to improve Google products.
- [OpenAI](https://platform.openai.com/api-keys) uses GPT-4.1 mini by default. API charges may apply.

Use fictional data and a restricted test key on localhost or a trusted private HTTPS preview. Keys live in page memory and pass through the server to the selected provider. Disconnect or reload to clear the key. Never commit keys or paste them into chat.

## How the Python version works

1. The browser sends the message and current demo order context to the Python server.
2. Keyword rules select a policy or order record and determine available actions.
3. The selected model drafts a reply using those facts. Store rules provide a fallback. Only a successful generation earns the AI reply label.
4. The shopper confirms any changes. The browser records them in session storage.

[Product decisions and evaluation plan](docs/product.md) · [Browser interface](index.html) · [Server](server.py)

## Test

Run `python3 -m unittest -v` from the project folder. Provider tests use simulated responses and require no network access. GitHub Actions runs the same tests on pushes and pull requests.

## Publish on GitHub Pages

In the repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, then **main** and **/docs**. Save and wait for the Pages workflow to finish. Only the contents of `docs/` are served. No server, paid API or deployment secrets are required.

After editing the interface, policy data or browser logic, run `python3 build_demo.py` and commit the updated `docs/index.html` and `worker/store.mjs`. GitHub Pages republishes changes pushed to this folder.

## Scope

This is a portfolio prototype. Orders, returns and support handoffs are simulated. The app handles one intent at a time. Language coverage varies by request. Public deployment would require authentication, server-side order authorization, managed credentials, rate limits, data protection and real commerce integrations.
