var index_default = {
  async fetch(request, env, ctx) {
    try {
      let outcome = await handle(request, env);
      if (outcome.hit && request.method === "GET") outcome = await dripOutcome(outcome, env);
      if (outcome.hit && env.DB) {
        const hit = outcome.hit;
        const db = env.DB;
        const limit = dailySoftLimit(env.DAILY_SOFT_LIMIT);
        const rec = function () { return recordHit(db, request, hit, limit).catch(function () {}); };
        ctx.waitUntil(hit.settled ? hit.settled.then(rec) : rec());
      }
      return outcome.response;
    } catch {
      return new Response("unavailable\n", {
        status: 500,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store"
        }
      });
    }
  }
};
