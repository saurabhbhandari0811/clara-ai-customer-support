import { loadPolicies } from "./policy-index.mjs";
import schema from "./schema.sql";
import { findOrder } from "./db.mjs";
import { reserveSlot } from "./limits.mjs";
import { DurableObject } from "cloudflare:workers";
import { handle } from "./chat.mjs";

// A single SQLite-backed object serializes reservations before Google is called.
export class Quota extends DurableObject {
  async loadUK() {
    return this.ctx.blockConcurrencyWhile(async () => {
      const s = this.ctx.storage;
      const result = await s.get("result");
      if (result) return result;
      const tries = (await s.get("tries")) || 0;
      if (tries >= 24) return { error: "Batch limit" };
      await s.put("tries", tries + 1);
      try {
        return await loadPolicies(this.env, s);
      } catch (e) {
        return { error: e.message.slice(0, 180) };
      }
    });
  }
  reserve(visitor) {
    return reserveSlot(this.ctx.storage.sql, visitor);
  }
}
export default {
  fetch(request, env) {
    if (
      request.method === "POST" &&
      new URL(request.url).pathname === "/policies/seed-uk-v1"
    )
      return env.LIMITS.getByName("uk-v1")
        .loadUK()
        .then((data) => Response.json(data));
    return handle(
      request,
      {
        ...env,
        quota: () => env.LIMITS.getByName("portfolio").reserve(null),
        readOrder: (id) => findOrder(env.CLARA_DB, id, schema),
      },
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
