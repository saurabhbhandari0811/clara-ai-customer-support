"""Generate a standalone GitHub Pages demo using the local app's UI and data."""

import json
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
assert "fetch(" not in html and "apiKey" not in html
(root / "docs/index.html").write_text(html, encoding="utf8")
