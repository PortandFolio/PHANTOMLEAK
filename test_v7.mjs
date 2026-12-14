import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import worker, { MAIL_DOMAINS, bkCard } from "./worker/index.js";

const KEY = "unit-test-dashboard-key";
const ENV = { ENVIRONMENT: "development", DAILY_SOFT_LIMIT: "85000", DASHBOARD_KEY: KEY };
const BANNED = /phantomleak|honeypot|honey pot/i;
function recDb(batches) {
  const writes = [];
  return {
    writes,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async first() {
              if (/FROM canary_batches WHERE id/.test(sql) && batches) {
                const r = batches.get(args[0]);
                return r ? { id: r[0], ts: r[1], week: r[2], kind: r[3], asn: r[4], path: r[5], rows: r[6] } : null;
              }
              return null;
            },
            async all() { return { results: [] }; },
            async run() {
              writes.push({ sql, args });
              if (batches && /INSERT OR IGNORE INTO canary_batches/.test(sql)) batches.set(args[0], args);
              return { success: true };
            }
          };
        }
      };
    }
  };
}
async function dl(path, env, db, init) {
  const pending = [];
  const res = await worker.fetch(new Request("https://quenhold.test" + path, init || { headers: { "user-agent": "python-requests/2.31" } }), { ...(env || ENV), DB: db || recDb() }, { waitUntil(p) { pending.push(p); } });
  const body = await res.text();
  await Promise.all(pending);
  return { res, body };
}
function luhn(num) {
  let sum = 0, alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let d = num.charCodeAt(i) - 48;
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d; alt = !alt;
  }
  return sum % 10 === 0;
}
const mod97 = (iban) => {
  const s = iban.slice(4) + iban.slice(0, 4);
  let r = 0;
  for (const ch of s) { const v = ch >= "A" ? ch.charCodeAt(0) - 55 : ch.charCodeAt(0) - 48; r = (v > 9 ? r * 100 + v : r * 10 + v) % 97; }
  return r;
};
const WORDS = fs.readFileSync(new URL("./tools/bip39_english.txt", import.meta.url), "utf8").trim().split("\n");

test("v7 cards: every card number FAILS Luhn over thousands of rows, with realistic brand prefixes, CVV and expiry noise", async () => {
  let n = 0;
  const brands = new Set();
  for (let k = 0; k < 3; k++) {
    const { res, body } = await dl("/cards.txt");
    assert.equal(res.status, 200);
    assert.ok(!BANNED.test(body));
    const rows = body.trim().split("\n");
    assert.equal(rows[0], "CARD|EXP|CVV|NAME|ADDRESS|CITY|ZIP|COUNTRY|EMAIL|PASSWORD|REF");
    for (const line of rows.slice(1)) {
      const f = line.split("|");
      assert.equal(f.length, 11, line);
      assert.match(f[0], /^\d{14,16}$/);
      assert.ok(!luhn(f[0]), "Luhn-valid card " + f[0].slice(0, 6));
      assert.match(f[1], /^(0[1-9]|1[0-2])\/\d{2}$/);
      assert.match(f[2], /^\d{3,4}$/);
      assert.ok(f[9].length > 0 && /^QH-[0-9A-Z]{14}$/.test(f[10]));
      brands.add(f[0][0] === "4" ? "visa" : /^(5[1-5]|2[2-7])/.test(f[0]) ? "mc" : /^3[47]/.test(f[0]) ? "amex" : /^35/.test(f[0]) ? "jcb" : /^3[068]/.test(f[0]) ? "diners" : /^6/.test(f[0]) ? "disc" : "other");
      n++;
    }
  }
  assert.ok(n >= 3000, "rows " + n);
  assert.ok(brands.has("visa") && brands.has("mc") && !brands.has("other"), [...brands].join());
});

test("v7 fullz embed the same kind of Luhn-failing cards and fake passwords", async () => {
  const { body } = await dl("/fullz.txt");
  const rows = body.trim().split("\n").slice(1);
  assert.ok(rows.length >= 1000, "rows " + rows.length);
  const allowed = new Set(MAIL_DOMAINS);
  for (const line of rows) {
    const f = line.split("|");
    assert.equal(f.length, 16, line);
    assert.ok(/^\d{14,16}$/.test(f[11]) && !luhn(f[11]), "fullz card");
    assert.ok(f[9].length > 0, "password");
    assert.ok(allowed.has(f[8].split("@")[1]), "domain " + f[8]);
  }
});

test("v7 wallet backups: BIP39 seeds are 12 real words with an INVALID checksum, eth/btc carry no valid key", async () => {
  const { body } = await dl("/wallet.txt");
  const seeds = [...body.matchAll(/^mnemonic = (.+)$/gm)].map((m) => m[1].split(" "));
  assert.ok(seeds.length >= 500, "seeds " + seeds.length);
  for (const words of seeds) {
    assert.equal(words.length, 12);
    let bits = "";
    for (const w of words) { const i = WORDS.indexOf(w); assert.ok(i >= 0, "word " + w); bits += i.toString(2).padStart(11, "0"); }
    const ent = bits.slice(0, 128), cs = bits.slice(128);
    const bytes = Buffer.from(ent.match(/.{8}/g).map((b) => parseInt(b, 2)));
    const h = createHash("sha256").update(bytes).digest()[0].toString(2).padStart(8, "0").slice(0, 4);
    assert.notEqual(cs, h, "valid BIP39 checksum found");
  }
  assert.ok(!/xprv|xpub|yprv|ypub|zprv|zpub|-----BEGIN/i.test(body));
});

test("v7 SQL/CSV/JSONL dumps: far bigger, row counts honest, no valid IBAN, only reserved domains", async () => {
  const allowed = new Set(MAIL_DOMAINS);
  const db = recDb();
  const { res, body } = await dl("/backup.sql", ENV, db);
  assert.equal(res.status, 200);
  const rows = body.match(/^INSERT INTO/gm).length;
  assert.ok(rows >= 2000, "rows " + rows);
  assert.ok(body.length > 1_000_000);
  assert.ok(!BANNED.test(body));
  for (const m of body.matchAll(/'([A-Z]{2}\d{2}[A-Z0-9]{12,30})'/g)) assert.notEqual(mod97(m[1]), 1, "valid IBAN " + m[1]);
  for (const m of body.matchAll(/[A-Za-z0-9._-]+@([a-z0-9.-]+)/g)) assert.ok(allowed.has(m[1]), m[1]);
  const act = db.writes.find((w) => /INSERT INTO activity/.test(w.sql));
  assert.equal(act.args[4], rows, "identities counter equals the real number of rows served");
  const csv = await dl("/users.csv");
  assert.ok(csv.body.trim().split("\n").length - 1 >= 2000);
  const jl = await dl("/users.jsonl");
  assert.ok(jl.body.trim().split("\n").length >= 2000);
  for (const l of jl.body.trim().split("\n").slice(0, 50)) JSON.parse(l);
});

test("v7 per-download uniqueness and canary round trip via the key-protected lookup", async () => {
  const batches = new Map();
  const db = recDb(batches);
  const a = await dl("/combo.txt", ENV, db);
  const b = await dl("/combo.txt", ENV, db);
  assert.notEqual(a.body.slice(0, 2000), b.body.slice(0, 2000), "two downloads differ");
  assert.equal(batches.size, 2, "one canary batch per download");
  for (const r of batches.values()) assert.equal(r.length, 7);
  for (const w of db.writes.filter((x) => /canary_batches/.test(x.sql))) assert.ok(!JSON.stringify(w.args).match(/\d+\.\d+\.\d+\.\d+/), "no IP stored");
  const [id, rec] = [...batches.entries()][0];
  const first = a.body === undefined ? null : null;
  // pick a combo password that carries a base36 canary token (14 chars) from the first download of that batch
  const dlOf = rec[6] ? [a, b][[...batches.keys()].indexOf(id)] : a;
  const toks = [...dlOf.body.matchAll(/:([0-9a-z]{14})$/gm)].map((m) => m[1]);
  assert.ok(toks.length > 100, "tokens " + toks.length);
  const q = encodeURIComponent("account password is " + toks[7]);
  const ok = await dl("/api/dashboard/canary?key=" + KEY + "&q=" + q, ENV, db);
  assert.equal(ok.res.status, 200);
  const j = JSON.parse(ok.body);
  assert.equal(j.found, true);
  assert.equal(j.batch.id, id);
  assert.equal(j.batch.path, "/combo.txt");
  const direct = JSON.parse((await dl("/api/dashboard/canary?key=" + KEY + "&batch=" + id, ENV, db)).body);
  assert.equal(direct.found, true);
  const nokey = await dl("/api/dashboard/canary?q=" + q, ENV, db);
  assert.equal(nokey.res.status, 404);
  const wrong = await dl("/api/dashboard/canary?key=wrong&q=" + q, ENV, db);
  assert.equal(wrong.res.status, 404);
  const other = await dl("/api/dashboard/canary?key=" + KEY + "&q=" + q, { ...ENV, DASHBOARD_KEY: KEY }, recDb(new Map()));
  assert.equal(JSON.parse(other.body).found, false, "unknown batch is not found");
});

test("v7 telemetry stays one event per request plus one aggregate counter row and one canary row", async () => {
  const db = recDb(new Map());
  await dl("/cards.txt", ENV, db);
  assert.equal(db.writes.filter((w) => /INSERT INTO activity/.test(w.sql)).length, 1);
  assert.equal(db.writes.filter((w) => /canary_batches \(/.test(w.sql)).length, 1);
  assert.ok(db.writes.filter((w) => /'wasted_s'/.test(w.sql)).length <= 1);
  assert.ok(db.writes.length <= 12, "writes " + db.writes.length);
});

test("v7 DAILY_SOFT_LIMIT 429 behaviour is unchanged for the new formats", async () => {
  const day = new Date().toISOString().slice(0, 10);
  const full = { writes: [], prepare(sql) { return { bind(...a) { return { async first() { return /counters WHERE key/.test(sql) ? { n: 85000 } : null; }, async all() { return { results: [] }; }, async run() { full.writes.push(sql); return { success: true }; } }; } }; } };
  for (const p of ["/cards.txt", "/combo.txt", "/fullz.txt", "/wallet.txt", "/backup.sql"]) {
    const { res } = await dl(p, ENV, full);
    assert.equal(res.status, 429, p);
  }
  void day;
});

test("v7 production tarpit streams, and a cancelled download is still recorded with the rows actually sent", async () => {
  const db = recDb(new Map());
  const pending = [];
  const res = await worker.fetch(new Request("https://quenhold.test/cards.txt", { headers: { "user-agent": "python-requests/2.31" } }), { ...ENV, ENVIRONMENT: "production", DB: db }, { waitUntil(p) { pending.push(p); } });
  assert.equal(res.status, 200);
  const reader = res.body.getReader();
  const first = await reader.read();
  assert.ok(first.value.length > 0);
  await reader.cancel();
  await Promise.all(pending);
  const act = db.writes.find((w) => /INSERT INTO activity/.test(w.sql));
  assert.ok(act, "recorded after cancel");
  assert.ok(act.args[4] > 0 && act.args[4] < 4096, "rows sent " + act.args[4]);
});

test("v7 IndexNow key file, sitemap and llms.txt", async () => {
  const key = fs.readFileSync(fileURLToPath(new URL("./tools/s_sitemap.js", import.meta.url)), "utf8").match(/INDEXNOW_KEY = "([0-9a-f]{32})"/)[1];
  assert.match(key, /^[0-9a-f]{32}$/);
  const k = await dl("/" + key + ".txt");
  assert.equal(k.res.status, 200);
  assert.match(k.res.headers.get("content-type"), /^text\/plain/);
  assert.equal(k.body, key);
  const sm = (await dl("/sitemap.xml")).body;
  for (const p of ["/</loc>", "/openapi.json", "/backups/", "/llms.txt"]) assert.ok(sm.includes(p), p);
  assert.ok(!/\/live|dashboard/.test(sm));
  const llms = await dl("/llms.txt");
  assert.equal(llms.res.status, 200);
  assert.ok(!BANNED.test(llms.body) && !/\/live|dashboard/.test(llms.body));
});

test("v7 storefront, listing and dumps never mention PhantomLeak or honeypot", async () => {
  for (const p of ["/", "/backups/", "/openapi.json", "/combo.txt", "/fullz.txt", "/cards.txt", "/wallet.txt"]) {
    const { res, body } = await dl(p);
    assert.equal(res.status, 200, p);
    assert.ok(!BANNED.test(body), p);
  }
  const listing = (await dl("/backups/")).body;
  assert.match(listing, /cards/i);
});

test("v7 /live shows the new KPI tiles in both languages", async () => {
  for (const lang of ["fr", "en"]) {
    const { res, body } = await dl("/live?lang=" + lang);
    assert.equal(res.status, 200);
    for (const id of ["stat-wasted", "stat-premium", "stat-batches"]) assert.ok(body.includes('id="' + id + '"'), id + " " + lang);
    assert.ok(!/undefined|NaN/.test(body.replace(/<script[\s\S]*?<\/script>/g, "")));
  }
});

test("v7 bkCard generator: 200,000 direct samples, none passes Luhn, all with plausible lengths and brand prefixes", () => {
  let bad = 0;
  for (let i = 0; i < 200000; i++) {
    const c = bkCard(() => (Math.random() * 4294967296) >>> 0);
    if (!/^\d{14,16}$/.test(c.num) || luhn(c.num)) bad++;
    assert.match(c.exp, /^(0[1-9]|1[0-2])\/\d{2}$/);
    assert.match(c.cvv, /^\d{3,4}$/);
  }
  assert.equal(bad, 0);
});
