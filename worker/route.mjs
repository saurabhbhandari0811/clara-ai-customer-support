import { lookup, policies, orders } from "./store.mjs";

const orderRoutes = {
  order_status: 2,
  cancel_order: 3,
  change_order: 3,
  return_item: 1,
  exchange_item: 1,
  refund_status: 2,
};
const guides = {
  company_policy: [0, 1, 2, 3],
  product_question: [4, 5],
  human_support: [6],
};
const messages = {
  greeting: "Hello! How can I help with your purchase?",
  unclear: "Could you share a little more about what you need?",
  unrelated: "I can only help with this demo store.",
};

export async function route(prediction, { q, oid, actions }, readOrder) {
  const { intents, orders: refs } = prediction;
  const requests = intents.filter((i) => Object.hasOwn(orderRoutes, i));
  const d = {
    intents,
    source:
      "Gemini intent · " +
      intents.map((i) => i.replaceAll("_", " ")).join(" + "),
  };
  const facts = [];
  if (requests.length) {
    const id =
      refs[0] ||
      (requests.length === 1 &&
      requests[0] === "order_status" &&
      !/\b\d{4,}\b/.test(q)
        ? oid
        : undefined);
    if (refs.length > 1) facts.push("Please ask about one order at a time.");
    else {
      const record = id ? (readOrder ? await readOrder(id) : orders[id]) : null;
      if (record && readOrder) d.source += " · Cloudflare D1";
      for (const label of requests) {
        const intent = orderRoutes[label];
        // Use the selected store workflow directly. Customer keywords cannot override it.
        const step = lookup(
          {
            q: "",
            oid: id,
            intent,
            actions,
            exchange: label === "exchange_item",
          },
          record ? { [id]: record } : {},
          intent,
        );
        if (label === "change_order")
          step.action = record ? "Contact support" : undefined;
        if (label === "refund_status" && record) {
          step.text = "Refund status is unavailable. " + policies[1][2];
          step.action = "Contact support";
        }
        if (requests.length === 1) {
          Object.assign(d, {
            intent,
            oid: id,
            action: step.action,
            choices: step.choices,
            exchange: label === "exchange_item",
          });
          if (step.choices) d.pending = label;
        }
        facts.push(step.text);
      }
      if (requests.length > 1)
        facts.push("Please handle one order request at a time.");
    }
  }
  for (const label of intents) {
    if (guides[label])
      for (const i of guides[label]) facts.push(policies[i][2]);
    if (messages[label]) facts.push(messages[label]);
  }
  if (intents.includes("human_support")) d.action = "Contact support";
  d.text = [...new Set(facts)].join("\n\n");
  return d;
}
