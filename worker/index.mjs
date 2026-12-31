import { runBatch } from "./return-batch.mjs";
import schema from "./schema.sql";
import { findOrder } from "./db.mjs";
import { reserveSlot } from "./limits.mjs";
import { DurableObject } from "cloudflare:workers";
import { handle } from "./chat.mjs";

// A single SQLite-backed object serializes reservations before Google is called.
export class Quota extends DurableObject {
  async returnsBatch(){
    const store=this.ctx.storage;
    const cached=await store.get("batch");
    if(cached)return cached;
    const tries=(await store.get("tries"))||0;
    if(tries>=2)return {error:"Batch limit"};
    await store.put("tries",tries+1);
    try {
      const result=await runBatch(this.env);
      await store.put("batch",result);
      return result;
    }catch(e){return {error:String(e.message).slice(0,180)}}
  }
  reserve(visitor) {
    return reserveSlot(this.ctx.storage.sql, visitor);
  }
}
export default {
  fetch(request, env) {
    if(request.method==="POST" && new URL(request.url).pathname==="/returns-batch-c4b409f") return env.LIMITS.getByName("returns-c4b409f").returnsBatch().then(data=>Response.json(data));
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
