// Local visual check: renders /live with synthetic sample rows to /tmp/obs_{lang}.html
import fs from "node:fs";
import worker from "../worker/index.js";
const now = Date.now();
const day = new Date().toISOString().slice(0, 10);
const paths = [["/.env","env_file","Nuclei"],["/tg.php","probe","Chrome"],["/bot.js","probe","Chrome"],["/sendmail.php","probe","Chrome"],["/openapi.json","openapi_spec","python-requests"],["/backups/quenhold_kyc_2026-W50.sql","sql_dump","curl"],["/wp-login.php","wp_login","Chrome"],["/api/v1/users","users_list","Go-http-client"],["/robots.txt","probe","GPTBot"],["/.git/config","git_config","Censys"],["/ajax.php","probe","Chrome"]];
const ops = ["Hetzner Online GmbH (AS24940)","Amazon.com (AS16509)","Imad Nabil Daher (AS213693)","DigitalOcean (AS14061)"];
const rows = [];
for (let i = 0; i < 400; i++) {
  const [p, lure, ua] = paths[(i * 7 + (i % 3)) % paths.length];
  const dump = /sql_dump|users_list/.test(lure) ? 1 : 0;
  rows.push({ id: 400 - i, ts: new Date(now - i * 2.3 * 60000 * (1 + (i % 5))).toISOString(), lure, country: ["DK","DE","US","NL","FR"][i % 5], ua, identities: dump ? 32 : 0, bytes: 2000, dump, asn_org: ops[i % 4], path: p });
}
const counters = { requests: 400, dumps: rows.filter((r) => r.dump).length, identities: 1280, bytes: 4e6 };
for (let d = 0; d < 12; d++) { const k = new Date(now - d * 864e5).toISOString().slice(0, 10); counters["day:" + k + ":hits"] = 20 + (d * 37) % 90; counters["day:" + k + ":dumps"] = d % 3; counters["day:" + k + ":identities"] = (d % 3) * 32; }
const db = { prepare(sql) { return { bind() { return {
  async first() { return null; },
  async all() {
    if (/FROM counters/.test(sql)) return { results: Object.entries(counters).map(([key, n]) => ({ key, n })) };
    if (/FROM breakdown/.test(sql)) return { results: [{ kind: "country", name: "DK", n: 200 }, { kind: "country", name: "DE", n: 100 }, { kind: "ua", name: "Chrome", n: 250 }, { kind: "lure", name: "probe", n: 300 }] };
    if (/FROM activity/.test(sql)) return { results: /LIMIT 40/.test(sql) ? rows.slice(0, 40) : rows };
    return { results: [] };
  }, async run() { return { success: true }; } }; } }; } };
const env = { ENVIRONMENT: "development", DAILY_SOFT_LIMIT: "85000", DB: db };
for (const lang of ["fr", "en"]) {
  const res = await worker.fetch(new Request("https://quenhold.test/live?lang=" + lang), env, { waitUntil() {} });
  fs.writeFileSync("/tmp/obs_" + lang + ".html", await res.text());
}
const api = await (await worker.fetch(new Request("https://quenhold.test/api/dashboard/stats"), env, { waitUntil() {} })).json();
fs.writeFileSync("/tmp/obs_api.json", JSON.stringify(api, null, 1));
console.log("ok", Object.keys(api).join(","));
