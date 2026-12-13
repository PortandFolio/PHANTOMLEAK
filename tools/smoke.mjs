import w, { generateIdentity, rotationKeys } from "../worker/index.js";
const now = new Date("2026-12-13T09:30:00Z");
console.log(rotationKeys(now));
for (const id of [42, 1337, 599999999, 100]) {
  const u = generateIdentity(id, now);
  const { transactions, ...rest } = u;
  console.log(JSON.stringify(rest));
}
const res = await w.fetch(new Request("https://x.test/backups/users_dump.sql?limit=2"), { ENVIRONMENT: "development" }, { waitUntil() {} });
console.log(res.status, res.headers.get("content-disposition"));
console.log((await res.text()).slice(0, 900));
const r2 = await w.fetch(new Request("https://x.test/api/dashboard/stats"), { ENVIRONMENT: "development" }, { waitUntil() {} });
console.log(r2.status, (await r2.json()).rotationBadge);
