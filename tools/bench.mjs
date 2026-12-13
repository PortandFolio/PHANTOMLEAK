const [,, file] = process.argv;
const w = (await import(file)).default;
const run = async (p) => { const t = performance.now(); const r = await w.fetch(new Request("https://x.test" + p), { ENVIRONMENT: "development" }, { waitUntil() {} }); await r.text(); return performance.now() - t; };
await run("/api/v1/export?limit=50");
for (const p of ["/api/v1/export?limit=200", "/api/v1/users?limit=50", "/backups/users_dump.sql"]) {
  const xs = []; for (let i = 0; i < 5; i++) xs.push(await run(p + (p.includes("?") ? "&" : "?") + "page=" + (i + 2)));
  console.log(p, Math.min(...xs).toFixed(1) + "ms min", (xs.reduce((a, b) => a + b) / xs.length).toFixed(1) + "ms avg");
}
