import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker/index.js";

const ENV = { ENVIRONMENT: "development", DAILY_SOFT_LIMIT: "85000" };
const BANNED = /phantomleak|honeypot|honey pot|synthetic|example[.]com|[.]invalid/i;
function recDb() {
  const writes = [];
  return {
    writes,
    prepare(sql) {
      return { bind(...args) { return { async first() { return null; }, async all() { return { results: [] }; }, async run() { writes.push({ sql, args }); return { success: true }; } }; } };
    }
  };
}
async function hit(path, init, db) {
  const pending = [];
  const res = await worker.fetch(new Request("https://quenhold.test" + path, init), { ...ENV, DB: db || recDb() }, { waitUntil(p) { pending.push(p); } });
  const body = await res.text();
  await Promise.all(pending);
  return { res, body };
}
const SPEC = [
  ["/wp-login.php", 200, /text\/html/, "wp_login"],
  ["/xmlrpc.php", 405, /text\/plain/, "wp_xmlrpc"],
  ["/wp-config.php.bak", 200, /text\/plain/, "wp_config"],
  ["/wp-json/wp/v2/users", 200, /application\/json/, "wp_users"],
  ["/.aws/credentials", 200, /text\/plain/, "aws_creds"],
  ["/.aws/config", 200, /text\/plain/, "aws_creds"],
  ["/.env.production", 200, /text\/plain/, "env_file"],
  ["/.env.backup", 200, /text\/plain/, "env_file"],
  ["/config.json", 200, /application\/json/, "config_json"],
  ["/.docker/config.json", 200, /application\/json/, "docker_config"],
  ["/.npmrc", 200, /text\/plain/, "npmrc"],
  ["/phpinfo.php", 200, /text\/html/, "phpinfo"],
  ["/actuator/env", 200, /spring-boot/, "actuator_env"],
  ["/actuator/health", 200, /spring-boot/, "actuator_health"],
  ["/server-status", 200, /text\/html/, "server_status"],
  ["/.git/HEAD", 200, /text\/plain/, "git_head"],
  ["/.git/config", 200, /text\/plain/, "git_config"],
  ["/.DS_Store", 200, /octet-stream/, "ds_store"],
  ["/debug/vars", 200, /application\/json/, "debug_vars"],
  ["/tg.php", 200, /application\/json/, "phish_tg"],
  ["/telegram.php", 200, /application\/json/, "phish_tg"],
  ["/bot.php", 200, /application\/json/, "phish_tg"],
  ["/sendmail.php", 200, /text\/plain/, "phish_mail"],
  ["/mailer.php", 200, /application\/json/, "phish_mail"],
  ["/admin/", 200, /text\/html/, "admin"],
  ["/phpmyadmin/", 200, /text\/html/, "phpmyadmin"],
  ["/pma/", 200, /text\/html/, "phpmyadmin"],
  ["/adminer.php", 200, /text\/html/, "adminer"]
];

test("v8 extra lure paths: status, content type, own lure name, no brand leakage", async () => {
  for (const [path, status, ctype, lure] of SPEC) {
    const db = recDb();
    const { res, body } = await hit(path, { headers: { "user-agent": "python-requests/2.31" } }, db);
    assert.equal(res.status, status, path);
    assert.match(res.headers.get("content-type") || "", ctype, path);
    assert.ok(body.length > 0 || status === 302, path + " body");
    assert.ok(!BANNED.test(body), "brand/marker leakage in " + path);
    const act = db.writes.find((w) => /INSERT INTO activity/.test(w.sql));
    assert.ok(act, path + " logged");
    assert.equal(act.args[1], lure, path + " lure");
    assert.equal(act.args[8], path, path + " logged path");
  }
});

test("v8 /wp-admin redirects to the login decoy", async () => {
  const { res } = await hit("/wp-admin/", { redirect: "manual" });
  assert.equal(res.status, 302);
  assert.match(res.headers.get("location"), /^\/wp-login[.]php/);
});

test("v8 fake secrets use no real provider formats", async () => {
  const blob = [];
  for (const p of ["/.aws/credentials", "/.aws/config", "/.env.production", "/.docker/config.json", "/.npmrc", "/wp-config.php.bak", "/actuator/env", "/config.json"]) blob.push((await hit(p)).body);
  const all = blob.join("\n");
  assert.ok(!/AKIA[0-9A-Z]{16}|ASIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36}|gho_|npm_[A-Za-z0-9]{36}|sk_live_|sk-[A-Za-z0-9]{32}|xox[abp]-|-----BEGIN [A-Z ]*PRIVATE KEY/.test(all));
  assert.match((await hit("/.aws/credentials")).body, /aws_access_key_id = QHKA[0-9A-F]{16}/);
  assert.match((await hit("/.npmrc")).body, /_authToken=qhnpm-[0-9a-f]{32}/);
});

test("v8 anything POSTed is discarded: never persisted, never echoed, never relayed", async () => {
  const secret = "SUBMITTED-SECRET-" + "7f3a9c";
  const paths = ["/wp-login.php", "/xmlrpc.php", "/phpmyadmin/", "/pma/", "/adminer.php", "/tg.php", "/telegram.php", "/bot.php", "/sendmail.php", "/mailer.php", "/admin/", "/login"];
  const realFetch = globalThis.fetch;
  let outbound = 0;
  globalThis.fetch = async (...a) => { outbound++; return realFetch(...a); };
  try {
    for (const p of paths) {
      const db = recDb();
      const body = "log=" + secret + "&pwd=" + secret + "&chat_id=1&text=" + secret + "&auth[password]=" + secret;
      const { res, body: text } = await hit(p + "?token=" + secret, { method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "curl/8" } }, db);
      assert.ok(res.status === 200 || res.status === 401 || res.status === 405, p + " " + res.status);
      assert.ok(!text.includes(secret), p + " echoed the submission");
      assert.ok(db.writes.length > 0, p + " logged");
      assert.ok(!JSON.stringify(db.writes).includes(secret), p + " persisted the submission");
      for (const w of db.writes) assert.ok(!/body|query|password|chat/i.test(w.sql.replace(/password_hash/g, "")), p + " suspicious column");
    }
  } finally {
    globalThis.fetch = realFetch;
  }
  assert.equal(outbound, 0, "no outbound request is ever made");
});

test("v8 login decoys always fail and use no credential-dependent content", async () => {
  for (const [p, re] of [["/wp-login.php", /incorrect/], ["/phpmyadmin/", /Access denied/], ["/adminer.php", /Invalid credentials/]]) {
    const a = await hit(p, { method: "POST", body: "log=alice&pwd=one&pma_username=alice&pma_password=one&auth[username]=alice" });
    const b = await hit(p, { method: "POST", body: "log=bob&pwd=two&pma_username=bob&pma_password=two&auth[username]=bob" });
    assert.match(a.body, re, p);
    assert.equal(a.body, b.body, p + " response independent of the submission");
    assert.ok(!/alice|bob/.test(a.body + b.body), p);
  }
});

test("v8 robots.txt gets the new Disallow lines; sitemap and robots never expose the dashboard", async () => {
  const robots = (await hit("/robots.txt")).body;
  for (const p of ["/wp-admin/", "/wp-login.php", "/xmlrpc.php", "/phpmyadmin/", "/adminer.php", "/actuator/", "/server-status", "/phpinfo.php", "/.aws/", "/.env.production", "/tg.php"]) assert.ok(robots.includes("Disallow: " + p), p);
  const sm = (await hit("/sitemap.xml")).body;
  for (const t of [robots, sm]) assert.ok(!/\/live|\/dashboard|\/api\/dashboard/.test(t));
});

test("v8 production tarpit delays kit and scanner paths and reports the seconds", async () => {
  const db = recDb();
  const pending = [];
  const t0 = Date.now();
  const res = await worker.fetch(new Request("https://quenhold.test/tg.php", { method: "POST", body: "x=1" }), { ENVIRONMENT: "production", DAILY_SOFT_LIMIT: "85000", DB: db }, { waitUntil(p) { pending.push(p); } });
  await res.text();
  await Promise.all(pending);
  assert.ok(Date.now() - t0 >= 1400, "delayed");
  assert.ok(db.writes.some((w) => /wasted_s/.test(w.sql)), "waste recorded in the aggregate counters");
});
