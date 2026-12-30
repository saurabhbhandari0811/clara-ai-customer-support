import { indexBatch, total, version } from "./rag.mjs";
import schema from "./schema.sql";
import { findOrder } from "./db.mjs";
import { reserveSlot } from "./limits.mjs";
import { DurableObject } from "cloudflare:workers";
import { handle } from "./chat.mjs";

// A single SQLite-backed object serializes reservations before Google is called.
export class Quota extends DurableObject {
  async progress(start = false) {
    const s = this.ctx.storage;
    const state = (await s.get(version)) ?? { submitted: 0, failures: 0 };
    if (
      start &&
      state.submitted < total &&
      state.failures < 3 &&
      (await s.getAlarm()) === null
    )
      await s.setAlarm(Date.now() + 250);
    return { ...state, total, version };
  }
  async alarm() {
    const s = this.ctx.storage;
    const state = await this.progress();
    if (state.submitted >= total || state.failures >= 3) return;
    try {
      state.submitted = await indexBatch(this.env, state.submitted);
      state.failures = 0;
    } catch {
      state.failures++;
    }
    await s.put(version, state);
    if (state.submitted < total && state.failures < 3)
      await s.setAlarm(Date.now() + (state.failures ? 15000 : 1500));
  }
  reserve(visitor) {
    return reserveSlot(this.ctx.storage.sql, visitor);
  }
}
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (
      (path === "/knowledge/status" && request.method === "GET") ||
      (path === "/knowledge/initialize" && request.method === "POST")
    ) {
      if (!env.AI || !env.KNOWLEDGE)
        return Response.json({ bound: false }, { status: 503 });
      const state = await env.LIMITS.getByName("ingest-" + version).progress(
        request.method === "POST",
      );
      return Response.json(
        { bound: true, ...state },
        { headers: { "cache-control": "no-store" } },
      );
    }
    return handle(
      request,
      { ...env, readOrder: (id) => findOrder(env.CLARA_DB, id, schema) },
      async () => {
        const ip = request.headers.get("cf-connecting-ip") || "unknown";
        const digest = await crypto.subtle.digest(
          "SHA-256",
          new TextEncoder().encode(Math.floor(Date.now() / 60000) + ":" + ip),
        );
        return env.LIMITS.getByName("portfolio").reserve(
          Array.from(new Uint8Array(digest)).join("-"),
        );
      },
    );
  },
};
