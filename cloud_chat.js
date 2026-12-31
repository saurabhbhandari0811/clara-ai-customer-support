const provider = "Gemini";
connect.textContent = "Try Gemini";
connect.onclick = () => {
  if (
    !enabled &&
    !confirm(
      "Send your question and sample order context through Cloudflare to Google Gemini? Google may use free-tier messages to improve products. Use fictional details only.",
    )
  )
    return;
  enabled = !enabled;
  connect.textContent = enabled ? "Turn off Gemini" : "Try Gemini";
};
async function cloudReply(payload) {
  async function fallback(error) {
    return { ...(await databaseLookup(payload)), error };
  }
  try {
    if (payload.q.length > 500) {
      return fallback("For Gemini, use up to 500 characters.");
    }
    const response = await fetch("WORKER_ENDPOINT", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(30000),
    });
    if (response.status === 429) {
      return fallback((await response.json()).error || "AI limit reached.");
    }
    if (!response.ok) throw Error();
    const result = await response.json();
    if (!result.intents?.length || !result.text) throw Error();
    return result;
  } catch {
    return fallback("Gemini unavailable. Showing store rules.");
  } finally {
    if (document.getElementById("info").open) refreshQuota();
  }
}

async function databaseLookup(payload) {
  const id = payload.q.match(/\b\d{4,}\b/)?.[0] || payload.oid;
  if (
    !id ||
    !/^10[0-9]{3}$/.test(id) ||
    Number(id) < 10002 ||
    Number(id) > 10501
  )
    return lookup(payload);
  try {
    const r = await fetch("ORDER_ENDPOINT/" + id, {
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) throw Error();
    const { order } = await r.json();
    if (!Array.isArray(order) || order.length !== 3) throw Error();
    const d = lookup(payload, { [id]: order });
    if (d.oid && [1, 2, 3].includes(d.intent))
      d.source = "Cloudflare D1 · " + d.source;
    return d;
  } catch {
    const d = lookup({ ...payload });
    if (!orders[id])
      return {
        source: "Demo orders",
        text: "Database temporarily unavailable. Try again or choose a saved example.",
        choices: ["10482", "10456", "10501"],
        offline: true,
      };
    d.source = "Saved example · " + d.source;
    return d;
  }
}

document.getElementById("classifyMessage").onclick = async function () {
  const out = document.getElementById("prediction");
  const input = document.getElementById("sampleMessage");
  const q = input.value.trim();
  if (!q) {
    out.textContent = "Enter a sample message first.";
    return;
  }
  this.disabled = input.disabled = true;
  out.textContent = "Classifying…";
  try {
    const response = await fetch("INTENT_ENDPOINT", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q }),
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(16000),
    });
    if (response.status === 429) {
      out.textContent = (await response.json()).error || "AI limit reached.";
      return;
    }
    if (!response.ok) throw Error();
    const { intents, orders, missing } = await response.json();
    out.textContent = [
      "Gemini · " + intents.map((i) => i.replaceAll("_", " ")).join(" + "),
      orders.length
        ? "Order references (unverified) · " + orders.join(", ")
        : "",
      missing.length ? "Ask for " + missing.join(", ") : "",
    ]
      .filter(Boolean)
      .join("\n");
  } catch {
    out.textContent = "Classification unavailable. Please retry.";
  } finally {
    refreshQuota();
    this.disabled = input.disabled = false;
  }
};

let quotaRequest = 0;
async function refreshQuota() {
  const n = ++quotaRequest;
  const box = document.getElementById("quotaDisplay");
  box.textContent = "Checking Clara’s allowance…";
  try {
    const res = await fetch("QUOTA_ENDPOINT", {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw Error();
    const { remaining, limit } = await res.json();
    if (n === quotaRequest)
      box.textContent =
        remaining +
        " of " +
        limit +
        " Clara calls left today · Shared · Resets at 00:00 UTC";
  } catch {
    if (n === quotaRequest)
      box.textContent = "Clara’s allowance is temporarily unavailable.";
  }
}
document.getElementById("quotaRefresh").onclick = refreshQuota;
new MutationObserver(() => {
  if (document.getElementById("info").open) refreshQuota();
}).observe(document.getElementById("info"), {
  attributes: true,
  attributeFilter: ["open"],
});
