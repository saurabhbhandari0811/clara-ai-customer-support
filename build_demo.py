"""Generate a standalone GitHub Pages demo using the local app's UI and data."""

import json
import re
from pathlib import Path
from server import orders, policies

root = Path(__file__).parent
html = (root / "index.html").read_text(encoding="utf8")


def replace_section(start, end, replacement):
    global html
    left = html.index(start)
    right = html.index(end, left)
    html = html[:left] + replacement + html[right:]


replace_section('<dialog id="linkbox">', '<dialog id="info">', "")
replace_section(
    "Replies use store rules",
    "Use fictional details only.",
    "This demo uses store rules. If your browser already has an on-device language model, you can enable it for English replies. Messages stay on your device. ",
)
replace_section(
    "let apiKey =",
    "function resetChat",
    'let enabled=false; const provider="On-device AI";\n',
)
replace_section(
    "connect.onclick =",
    "let state =",
    (root / "demo.js").read_text(encoding="utf8") + "\n",
)
replace_section(
    "async function request(mode",
    "a.textContent = d.text;",
    """form.querySelector("button").disabled = true;
        try {
          const d = lookup(payload);
          if (enabled && !/[ऀ-ॿ]/.test(q)) {
            a.textContent = d.text + "\\n\\nDrafting on device…";
            await generate(d, q);
          }
          """,
)
html = html.replace("Connect AI", "Enable local AI").replace(
    "Demo store · AI can make mistakes. Please check important\n        details.",
    "Free demo · Sample orders only · No API key required",
)
data = json.dumps([policies, orders], ensure_ascii=False)
html = html.replace(
    "<script>", "<script>\n      const [policies,orders] = " + data + ";"
)
lookup = (
    "function lookup" + (root / "demo.js").read_text().split("function lookup", 1)[1]
)
(root / "worker/store.mjs").write_text(
    "export const [policies,orders] = " + data + ";\nexport " + lookup
)
config = root / "worker-url.txt"
if config.exists():
    url = config.read_text().strip().rstrip("/")
    if not re.fullmatch(
        r"https://clara-ai-customer-support\.[a-z0-9-]+\.workers\.dev", url
    ):
        raise ValueError("Expected the public Clara Worker origin")
    replace_section('const provider="On-device AI"', "function resetChat", "")
    replace_section(
        "// Browser-only",
        "function lookup",
        (root / "cloud_chat.js")
        .read_text()
        .replace("WORKER_ENDPOINT", url + "/chat")
        .replace("ORDER_ENDPOINT", url + "/orders"),
    )
    replace_section(
        "if (enabled &&",
        "a.textContent = d.text;",
        r"""if (enabled && !d.offline) {
            a.textContent=d.text+"\n\nWaiting for Gemini…";
            await cloudReply(d,payload);
          }
          """,
    )
    replace_section(
        "This demo uses store rules.",
        "Use fictional details only.",
        "Try Gemini sends questions to Cloudflare Workers AI for semantic search and Google Gemini for replies. Expand Retrieved sources to inspect the passages. ",
    )
    html = html.replace(
        "a.append(s);", "a.append(s); showSources(a,d.sources);"
    ).replace("Ask me anything...", "Try #10200 or enable Gemini for product prices")
    html = html.replace("Enable local AI", "Try Gemini").replace(
        "const d = lookup(payload);", "const d = await databaseLookup(payload);"
    )
    html = html.replace(
        "Free demo · Sample orders only · No API key required",
        "V1.2 · Sample data only · Order numbers go to Cloudflare.",
    )
    html = html.replace(
        "Use sample orders",
        "Explore 500 fictional orders (#10002–#10501). Order numbers go to Cloudflare D1 through the Worker. Changes stay in this tab. Use sample orders",
    )
else:
    assert "fetch(" not in html
assert "apiKey" not in html
(root / "docs/index.html").write_text(html, encoding="utf8")
