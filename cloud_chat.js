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
async function cloudReply(d, payload) {
  try {
    if (payload.q.length > 500) {
      d.error = "For Gemini, use up to 500 characters.";
      return;
    }
    const response = await fetch("WORKER_ENDPOINT", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 429) {
      d.error = "Gemini limit reached. Please try later.";
      return;
    }
    if (!response.ok) throw Error();
    const result = await response.json();
    if (!result.generated || result.provider !== "Gemini" || !result.text)
      throw Error();
    Object.assign(d, { text: result.text, generated: true, provider });
  } catch {
    d.error = "Gemini unavailable. Showing store rules.";
  }
}
