export const [policies,orders] = [[["Shipping guide", "ship|delivery|deliver|arrive|express|international", "Standard US shipping takes 3–5 business days and is free over $75, otherwise $6. Express takes 1–2 business days and costs $15. We currently ship within the US."], ["Returns & exchanges", "return|exchange|refund|send back|swap", "Unused items with tags can be returned or exchanged within 30 days of delivery. Return labels are free. Refunds take 5–7 business days after inspection."], ["Order tracking", "track|where|status|package|order|parcel", "Tracking updates may take up to 24 hours to appear after dispatch."], ["Order changes", "cancel|address|change my order", "Only processing orders can be canceled. Address changes require a support specialist."], ["Product care", "wash|clean|care|material|fabric", "Our 100% cotton Everyday Tee can be machine washed cold and air dried. Spot clean the Canvas Tote with mild soap."], ["Size guide", "siz|fit|measure", "Everyday Tee runs true to size. Chest measurements in inches are S 35–37, M 38–40, L 41–43 and XL 44–46."], ["Customer care", "agent|human|person|support|damaged|broken|missing|wrong item", "A support specialist can review this. For damaged items, keep the packaging and a photo of the damage."]], {"10482": ["Everyday Tee", "In transit", "Expected in two business days."], "10456": ["Canvas Tote", "Delivered", "Delivered 6 days ago."], "10501": ["Everyday Tee", "Processing", "Dispatch expected tomorrow."]}];
export function lookup(
  { q, actions, oid, intent, exchange },
  catalog = orders,
  routeIntent,
) {
  const id = q.match(/\b\d{4,}\b/)?.[0];
  oid = id || oid;
  if (routeIntent === undefined) {
    // Collect independent topics before falling back to single-keyword precedence.
    const tracking =
      /\b(track(?:ing)?|where|status|parcel|package|arriv\w*|unreceived)\b|(?:not|n't|never|still).{0,25}(?:received|seen|arrived)|nowhere to be seen/i.test(
        q,
      );
    const generalReturn =
      /(?:return|refund|exchange)s?\s+(?:policy|policies|window|rules)|how long.{0,25}(?:refund|return)|policy.{0,25}(?:return|refund)/i.test(
        q,
      );
    const shipping =
      /express|shipping (?:cost|fee|rate|policy)|(?:cost|charge|how much).{0,25}ship|free shipping|international|standard shipping/i.test(
        q,
      );
    const topics = [];
    if (tracking || (id && (generalReturn || shipping))) topics.push(2);
    if (generalReturn) topics.push(1);
    if (shipping) topics.push(0);
    if (/\b(wash|fabric|clean|material)\b/i.test(q)) topics.push(4);
    if (/\b(size|sizing|measurements)\b/i.test(q)) topics.push(5);
    if (/\b(cancel|change my order|address)\b/i.test(q)) topics.push(3);
    if (/\b(human|agent|specialist|contact support)\b/i.test(q)) topics.push(6);
    if (topics.length > 1) {
      const parts = topics.map((i) =>
        lookup(
          { q: i === 1 ? "policy" : q, oid, actions, exchange },
          catalog,
          i,
        ),
      );
      const primary = parts.find((p) => p.intent === 3) || parts[0];
      const result = {
        ...primary,
        source: parts.map((p) => p.source).join(" + "),
        text: parts.map((p) => p.text).join("\n\n"),
      };
      if (topics.includes(6)) result.action = "Contact support";
      return result;
    }
  }
  const selected =
    routeIntent ??
    [6, 3, 1, 5, 4, 0, 2].find((i) => new RegExp(policies[i][1], "i").test(q));
  intent =
    selected ??
    (/^#?\d+$/.test(q) ? intent : undefined) ??
    (id ? 2 : undefined);
  if (intent === undefined)
    return {
      source: "Support guide",
      text: "Try “Track #10482”, “Return #10456”, “Cancel #10501”, or ask about shipping, product care or sizes.",
      action: "Contact support",
    };
  const [source, , text] = policies[intent];
  const d = { intent, source, text, oid };
  if (intent === 6) d.action = "Contact support";
  if (
    ![1, 2, 3].includes(intent) ||
    (intent === 1 && /policy|window|how long/i.test(q))
  )
    return d;
  if (!catalog[oid])
    return {
      ...d,
      choices: ["10482", "10456", "10501"],
      text:
        (oid ? "I couldn’t find that order. " : "") +
        "Choose a sample order below or enter its number.",
    };
  const [item, status, detail] = catalog[oid];
  d.text =
    "Order #" +
    oid +
    " · " +
    item +
    "\n" +
    (actions[oid] || status + ". " + detail);
  if (actions[oid]) return d;
  if (intent === 2 && /[ऀ-ॿ]/.test(q)) {
    d.text =
      "आपका ऑर्डर #" +
      oid +
      " (" +
      item +
      ") " +
      {
        "In transit": "रास्ते में है। दो कार्यदिवसों में डिलीवरी की उम्मीद है।",
        Delivered: "6 दिन पहले डिलीवर हो चुका है।",
        Processing: "तैयार किया जा रहा है। इसे कल भेजे जाने की उम्मीद है।",
      }[status];
  }
  if (intent === 1) {
    if (status === "Delivered") {
      d.text += " " + text + " Confirm below if your item is unused with tags.";
      d.action =
        /exchange|swap/i.test(q) || exchange
          ? "Request exchange"
          : "Request return";
    } else d.text += " Returns can be started after delivery.";
  }
  if (intent === 3) {
    d.text += " " + text;
    d.action =
      status === "Processing" && !/address/i.test(q)
        ? "Cancel order"
        : "Contact support";
  }
  return d;
}
