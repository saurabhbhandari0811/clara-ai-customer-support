import schema from "./schema.sql";
import { findOrder } from "./db.mjs";
import { reserveSlot } from "./limits.mjs";
import { DurableObject } from "cloudflare:workers";
import { handle } from "./chat.mjs";

// A single SQLite-backed object serializes reservations before Google is called.
export class Quota extends DurableObject {
  reserve(visitor) {
    return reserveSlot(this.ctx.storage.sql, visitor);
  }
}
export default {
  fetch(request, env) {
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
        const bucket =
          new URL(request.url).pathname === "/retrieve"
            ? "uk-retrieval"
            : "portfolio";
        return env.LIMITS.getByName(bucket).reserve(
          Array.from(new Uint8Array(digest)).join("-"),
        );
      },
    );
  },
};
