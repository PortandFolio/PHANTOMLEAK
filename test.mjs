import test from "node:test";
import assert from "node:assert/strict";
import worker, { generateIdentity, classifyHit, pathCategory, uaFamily, operatorOf, cleanPath, rotationKeys, ibanMod97, bech32Ok, base58CheckOk, MAIL_DOMAINS, MAX_ID } from "./worker/index.js";

const ENV = { ENVIRONMENT: "development", DAILY_SOFT_LIMIT: "85000" };
const ctx = { waitUntil() {} };
const call = (path, env = ENV, init) => worker.fetch(new Request("https://quenhold.test" + path, init), env, ctx);
const W50 = new Date("2026-12-09T10:00:00Z");
const W51 = new Date("2026-12-16T10:00:00Z");
const IBAN_LEN = { CH: 21, FR: 27, DE: 22, GB: 22, LU: 20, NL: 18, ES: 24, IT: 27 };
const CONSUMER = /@(?:gmail|googlemail|outlook|hotmail|live|yahoo|ymail|icloud|me|mac|proton|protonmail|pm|aol|gmx|zoho|fastmail|hey)[.]/i;

function sample(n, seedStep = 599_999_9) {
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(1 + ((i * 599_999_93 + 17 * i * i + 42) % MAX_ID));
  return ids;
}
const IDS = sample(1000);

function mockDb(counters = {}) {
  const writes = [];
  return {
    writes,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async first() {
              if (/SELECT n FROM counters WHERE key/.test(sql)) {
                const v = counters[args[0]];
                return v === undefined ? null : { n: v };
              }
              return null;
            },
            async all() {
              if (/SELECT key, n FROM counters/.test(sql)) return { results: Object.entries(counters).map(([key, n]) => ({ key, n })) };
              return { results: [] };
            },
            async run() {
              writes.push(sql);
              return { success: true };
            }
          };
        }
      };
    }
  };
}

test("rotation keys: ISO week rolls Monday 00:00 UTC", () => {
  assert.equal(rotationKeys(new Date("2026-12-13T23:59:59Z")).week, "2026-W50");
  assert.equal(rotationKeys(new Date("2026-12-14T00:00:00Z")).week, "2026-W51");
  assert.equal(rotationKeys(new Date("2026-12-07T00:00:00Z")).week, "2026-W50");
  assert.equal(rotationKeys(new Date("2026-12-06T23:59:59Z")).week, "2026-W49");
  assert.equal(rotationKeys(new Date("2027-01-01T12:00:00Z")).week, "2026-W53");
  assert.equal(rotationKeys(W50).month, "2026-12");
  assert.equal(rotationKeys(W51).month, "2026-12");
});

test("hybrid rotation: id%5===0 stable across weeks of one month, others change", () => {
  assert.notEqual(rotationKeys(W50).week, rotationKeys(W51).week);
  let stable = 0, changed = 0, anchoredTotal = 0, weeklyTotal = 0;
  for (let i = 1; i <= 500; i++) {
    const id = i * 1_199_999 % MAX_ID + 1;
    const a = JSON.stringify(generateIdentity(id, W50));
    const b = JSON.stringify(generateIdentity(id, W51));
    if (id % 5 === 0) { anchoredTotal++; if (a === b) stable++; }
    else { weeklyTotal++; if (a !== b) changed++; }
  }
  assert.ok(anchoredTotal > 50 && weeklyTotal > 300, "sample mix " + anchoredTotal + "/" + weeklyTotal);
  assert.equal(stable, anchoredTotal);
  assert.equal(changed, weeklyTotal);
});

test("anchored ids change when the UTC month changes", () => {
  const jan = new Date("2027-01-12T10:00:00Z");
  let diff = 0;
  for (let id = 5; id <= 500; id += 5) if (JSON.stringify(generateIdentity(id, W50)) !== JSON.stringify(generateIdentity(id, jan))) diff++;
  assert.equal(diff, 100);
});

test("same (id, week) is deterministic across days and across endpoints", async () => {
  const a = generateIdentity(1337, new Date("2026-12-07T00:00:00Z"));
  const b = generateIdentity(1337, new Date("2026-12-13T23:59:59Z"));
  assert.deepEqual(a, b);
  const now = new Date();
  const api = await (await call("/api/v1/users/1337")).json();
  const insp = (await (await call("/api/dashboard/inspect/1337")).json()).identity;
  const expect = JSON.parse(JSON.stringify(generateIdentity(1337, now)));
  const { object, ...apiUser } = api;
  assert.deepEqual(apiUser, expect);
  assert.deepEqual(insp, expect);
  const list = await (await call("/api/v1/users?limit=5&page=" + Math.ceil(1337 / 5))).json();
  assert.deepEqual(list.data.find((u) => u.id === 1337), expect);
});

test("1000 profiles: every IBAN has a country prefix, right length and INVALID mod-97", () => {
  let n = 0;
  const seen = new Set();
  for (const id of IDS) {
    const u = generateIdentity(id, W50);
    if (u.iban === null) continue;
    n++;
    const cc = u.iban.slice(0, 2);
    seen.add(cc);
    assert.ok(IBAN_LEN[cc], "country " + cc);
    assert.equal(u.iban.length, IBAN_LEN[cc]);
    assert.notEqual(ibanMod97(u.iban), 1, "valid IBAN " + u.iban);
    assert.ok(!u.iban.startsWith("ZZ") && !u.iban.includes("SNTX"));
  }
  assert.ok(n > 850);
  assert.equal(seen.size, 8, "all 8 countries: " + [...seen]);
});

test("no filterable signatures in generated profiles", () => {
  for (const id of IDS) {
    const u = generateIdentity(id, W50);
    const s = JSON.stringify(u);
    assert.ok(!/[$]synthetic[$]|SNTX|synthetic|fake/i.test(s), "marker in " + id);
    assert.ok(!/example[.]com|[.]invalid|[.]example\b/i.test(s));
    assert.ok(!CONSUMER.test(u.email), u.email);
    if (u.api_key) assert.ok(!/syn$/i.test(u.api_key) && /^(qh_live_|cust_sk_|vault_tok_)/.test(u.api_key));
    assert.ok(!/^syn/.test(u.transactions[0].ref) && !/syn-tx/.test(s));
    assert.ok(/^[$]2b[$]\d\d[$][./A-Za-z0-9]{53}$/.test(u.password_hash) ? u.password_hash.length === 60 : /^[0-9a-f]{64}$/.test(u.password_hash), u.password_hash);
    assert.ok(!bech32Ok(u.btc_bech32) && !base58CheckOk(u.btc_legacy));
    assert.ok(/^0x[0-9a-f]{20}q[0-9a-f]{19}$/.test(u.eth_address));
    assert.equal(u.seed_phrase.split(" ").every((w) => w.length >= 9), true);
  }
});

test("hash formats: both bcrypt (60 chars) and sha256 hex (64 chars) appear", () => {
  let bc = 0, sha = 0;
  for (const id of IDS) {
    const h = generateIdentity(id, W50).password_hash;
    if (/^[$]2b[$](?:10|12)[$]/.test(h) && h.length === 60) bc++;
    else if (/^[0-9a-f]{64}$/.test(h)) sha++;
    else assert.fail("odd hash " + h);
  }
  assert.ok(bc > 300 && sha > 250, bc + "/" + sha);
});

test("email pool: 24+ unpublished non-MX domains, no consumer providers", () => {
  assert.ok(MAIL_DOMAINS.length >= 24, String(MAIL_DOMAINS.length));
  for (const d of MAIL_DOMAINS) {
    assert.ok(/[.]quenhold-[a-z0-9-]+[.]workers[.]dev$/.test(d) || /[.]internal$/.test(d), d);
    assert.ok(!CONSUMER.test("@" + d) && !/example|invalid/.test(d));
  }
  const used = new Set();
  for (const id of IDS) used.add(generateIdentity(id, W50).email.split("@")[1]);
  assert.equal(used.size, MAIL_DOMAINS.length);
  assert.ok([...used].some((d) => d.endsWith(".internal")) && [...used].some((d) => d.endsWith(".workers.dev")));
});

test("~10% nulls on optional fields (phone, iban, card_last4, city, api_key)", () => {
  for (const f of ["phone", "iban", "card_last4", "city", "api_key"]) {
    const nulls = IDS.filter((id) => generateIdentity(id, W50)[f] === null).length;
    const rate = nulls / IDS.length;
    assert.ok(rate >= 0.05 && rate <= 0.2, f + " null rate " + rate);
  }
});

test("phones stay in reserved ranges with varied formatting", () => {
  const re = {
    US: /^[+]1[- ]?555[- ]?01\d\d$/, GB: /^[+]44[- ]?7700[- ]?900\d{3}$/,
    CH: /^[+]41[- ]?70[- ]?000[- ]?\d{4}$/, FR: /^[+]33[- ]?6[- ]?00[- ]?00[- ]?\d{4}$/
  };
  const styles = new Set();
  for (const id of IDS) {
    const u = generateIdentity(id, W50);
    if (u.phone === null) continue;
    assert.ok(re[u.country_code].test(u.phone), u.phone);
    styles.add(u.phone.includes("-") ? "dash" : u.phone.includes(" ") ? "space" : "compact");
  }
  assert.equal(styles.size, 3);
});

test("created_at spreads naturally, never beyond the current week/month start, with fresh 2026 signups", () => {
  const k = rotationKeys(W50);
  let y2026 = 0, early = 0;
  for (const id of IDS) {
    const u = generateIdentity(id, W50);
    const ms = Date.parse(u.created_at);
    assert.ok(ms <= (id % 5 === 0 ? k.monthStart : k.weekStart), "created_at in future " + u.created_at);
    if (u.created_at.startsWith("2026")) y2026++;
    if (u.created_at < "2022") early++;
    for (const tx of u.transactions) assert.ok(Date.parse(tx.at) >= ms && Date.parse(tx.at) <= (id % 5 === 0 ? k.monthStart : k.weekStart));
  }
  assert.ok(y2026 > 150, "2026 signups " + y2026);
  assert.ok(early > 100, "older signups " + early);
});

test("lure payloads carry zero markers and only allowed email domains", async () => {
  const paths = [
    "/api/v1/users?limit=50", "/api/v1/wallets?limit=50", "/api/v1/export?limit=200", "/api/v1/users/42", "/api/v1/wallets/42",
    "/backups/users_dump.sql", "/backups/wallets_export.csv", "/backups/vault_balances.jsonl", "/.env", "/config.json",
    "/debug/config", "/.git/config", "/backups/", "/sitemap.xml", "/robots.txt", "/graphql"
  ];
  const allowed = new Set(MAIL_DOMAINS);
  for (const p of paths) {
    const res = await call(p);
    assert.equal(res.status, 200, p);
    const body = await res.text();
    assert.ok(!/[$]synthetic[$]|SNTX|synthetic|fake|vnt_live|-syn\b|syn"|syn,|syn\n/i.test(body), "marker in " + p);
    assert.ok(!/example[.](?:com|org|net)|[.]invalid|[.]example\b|synthetic-placeholder/i.test(body), "example/invalid in " + p);
    assert.ok(!/"iban":"ZZ|ZZ\d\dSNTX/.test(body), p);
    for (const m of body.matchAll(/[A-Za-z0-9._-]+@([a-z0-9.-]+)/g)) {
      assert.ok(allowed.has(m[1]) || /^(?:db|cache)-01/.test(m[1]), "email domain " + m[1] + " in " + p);
      assert.ok(!CONSUMER.test("@" + m[1]));
    }
  }
});

test("weekly-dated Content-Disposition names on dump endpoints and lure index links", async () => {
  const wk = rotationKeys(new Date()).week;
  const expected = {
    "/backups/users_dump.sql": "quenhold_kyc_" + wk + ".sql",
    "/backups/wallets_export.csv": "custody_export_" + wk + ".csv",
    "/backups/vault_balances.jsonl": "vault_balances_" + wk + ".jsonl",
    ["/backups/quenhold_kyc_" + wk + ".sql"]: "quenhold_kyc_" + wk + ".sql",
    ["/backups/custody_export_" + wk + ".csv"]: "custody_export_" + wk + ".csv",
    ["/backups/vault_balances_" + wk + ".jsonl"]: "vault_balances_" + wk + ".jsonl",
    "/api/v1/export": "quenhold_clients_" + wk + ".csv"
  };
  for (const [p, name] of Object.entries(expected)) {
    const res = await call(p);
    assert.equal(res.status, 200, p);
    assert.equal(res.headers.get("content-disposition"), 'attachment; filename="' + name + '"', p);
  }
  const idx = await (await call("/backups/")).text();
  for (const n of ["quenhold_kyc_" + wk + ".sql", "custody_export_" + wk + ".csv", "vault_balances_" + wk + ".jsonl"]) {
    assert.ok(idx.includes('href="/backups/' + n + '"'), n);
  }
  const sm = await (await call("/sitemap.xml")).text();
  assert.ok(sm.includes("quenhold_kyc_" + wk + ".sql"));
});

test("default dump slices differ by endpoint and ISO week; explicit page is honoured", async () => {
  const a = await (await call("/backups/users_dump.sql")).text();
  const b = await (await call("/backups/wallets_export.csv")).text();
  const idsA = [...a.matchAll(/VALUES \((\d+),/g)].map((m) => Number(m[1]));
  const idsB = [...b.matchAll(/^"(\d+)",/gm)].map((m) => Number(m[1]));
  assert.equal(idsA.length, 32);
  assert.equal(idsB.length, 32);
  assert.notEqual(idsA[0], idsB[0]);
  const explicit = await (await call("/backups/users_dump.sql?page=1")).text();
  assert.ok(explicit.includes("VALUES (1,"));
  const list = await (await call("/api/v1/users?limit=3&page=2")).json();
  assert.deepEqual(list.data.map((u) => u.id), [4, 5, 6]);
});

test("multi-ID inspector returns distinct no-store profiles", async () => {
  const seen = new Set();
  for (const id of [42, 1337, 599999999]) {
    const res = await call("/api/dashboard/inspect/" + id);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("cache-control"), /no-store/);
    const j = await res.json();
    assert.equal(j.notice, "synthetic");
    assert.equal(j.id, id);
    assert.equal(j.rotationWeek, rotationKeys(new Date()).week);
    assert.equal(j.identity.id, id);
    seen.add(j.identity.email + "|" + j.identity.full_name);
  }
  assert.equal(seen.size, 3);
  const viaForm = await (await call("/api/dashboard/inspect?profile=1337&lang=en")).json();
  assert.equal(viaForm.id, 1337);
});

test("inspector rejects out-of-range ids", async () => {
  for (const id of ["0", "600000001", "abc", "-5", "1000000000"]) {
    const res = await call("/api/dashboard/inspect/" + id);
    assert.equal(res.status, 400, id);
    assert.ok((await res.json()).error);
  }
  assert.equal((await call("/api/dashboard/inspect/600000000")).status, 200);
  assert.equal((await call("/api/dashboard/inspect/1")).status, 200);
});

test("FR/EN dashboard rendering, rotation badge, toggle and v3 prompts on /dashboard and /live", async () => {
  const wk = rotationKeys(new Date()).week;
  for (const path of ["/dashboard", "/live"]) {
    const fr = await (await call(path + "?lang=fr")).text();
    const en = await (await call(path + "?lang=en")).text();
    assert.match(fr, /<html lang="fr">/);
    assert.match(en, /<html lang="en">/);
    assert.ok(fr.includes(wk + " · 80% rotation hebdo / 20% socle mensuel"), path + " fr badge");
    assert.ok(en.includes(wk + " · 80% weekly rotation / 20% monthly anchor"), path + " en badge");
    for (const html of [fr, en]) {
      assert.ok(html.includes("phantomleak-lang") && html.includes('data-set-lang="fr"') && html.includes('data-set-lang="en"'));
      assert.ok(html.includes('name="profile"') && html.includes("no-store"));
      assert.ok(html.includes("PhantomLeak") && html.includes("rotation-badge"));
      for (const needle of ["600", "85", "MOD-97", "2026-W50", "bcrypt", "SHA-256", "10%", "Cloudflare Workers", "0 CHF", ".internal", "quenhold_kyc_", "vault_balances_", "id % 5 === 0"]) {
        if (needle === "2026-W50") continue;
        assert.ok(html.includes(needle), path + " missing " + needle);
      }
    }
    assert.ok(fr.includes("Rotation hybride") && fr.includes("rotation hebdo"));
    assert.ok(en.includes("Hybrid rotation") && en.includes("weekly"));
    assert.ok(fr.includes("socle mensuel") || fr.includes("MENSUELLE"));
    assert.ok(en.includes("MONTHLY UTC epoch"));
  }
  const frT = await (await call("/dashboard?lang=fr")).text();
  assert.ok(frT.includes("Copier le prompt") && frT.includes("Rejoindre le mouvement"));
  const enT = await (await call("/dashboard?lang=en")).text();
  assert.ok(enT.includes("Copy the prompt") && enT.includes("Join the movement"));
  assert.ok(!frT.includes("$synthetic$v1$") && !enT.includes("$synthetic$v1$") && !frT.includes("vnt_live") && !enT.includes("vnt_live"));
});

test("stats JSON exposes rotationWeek", async () => {
  const j = await (await call("/api/dashboard/stats")).json();
  assert.equal(j.rotationWeek, rotationKeys(new Date()).week);
  assert.match(j.rotationWeek, /^\d{4}-W\d{2}$/);
  assert.match(j.rotationBadge, /80% rotation hebdo \/ 20% socle mensuel$/);
  const en = await (await call("/api/dashboard/stats?lang=en")).json();
  assert.match(en.rotationBadge, /80% weekly rotation \/ 20% monthly anchor$/);
});

test("85k/day shield: below limit lures serve and record; at limit lures 429, dashboard stays up with looted banner", async () => {
  const day = new Date().toISOString().slice(0, 10);
  const key = "day:" + day + ":hits";
  const below = mockDb({ [key]: 84999 });
  const ok = await call("/api/v1/users/42", { ...ENV, DB: below });
  assert.equal(ok.status, 200);

  const full = mockDb({ [key]: 85000, [("day:" + day + ":identities")]: 1200, [("day:" + day + ":dumps")]: 40, requests: 90000 });
  const env = { ...ENV, DB: full };
  const wall = await call("/api/v1/users", env);
  assert.equal(wall.status, 429);
  assert.ok(Number(wall.headers.get("retry-after")) > 0);
  assert.equal(full.writes.length, 0, "no D1 writes once the shield is on");
  for (const p of ["/login", "/.env", "/backups/users_dump.sql", "/api/v1/export"]) assert.equal((await call(p, env)).status, 429, p);

  for (const p of ["/dashboard", "/live", "/api/dashboard/stats"]) assert.equal((await call(p, env)).status, 200, p);
  const fr = await (await call("/dashboard?lang=fr", env)).text();
  const en = await (await call("/live?lang=en", env)).text();
  assert.ok(/COFFRE D\u00c9VALIS\u00c9 !/.test(fr) && !/id="looted" class="looted" role="alert" hidden/.test(fr));
  assert.ok(/VAULT LOOTED!/.test(en) && !/id="looted" class="looted" role="alert" hidden/.test(en));
  const stats = await (await call("/api/dashboard/stats", env)).json();
  assert.equal(stats.quota.reached, true);
  assert.equal(stats.quota.dailyLimit, 85000);
  assert.equal(stats.rotationWeek, rotationKeys(new Date()).week);
  assert.equal((await call("/api/dashboard/inspect/42", env)).status, 200);
});

test("env.DAILY_SOFT_LIMIT defaults to 85000 and wallet/list endpoints stay bounded", async () => {
  const day = new Date().toISOString().slice(0, 10);
  const db = mockDb({ ["day:" + day + ":hits"]: 85000 });
  assert.equal((await call("/api/v1/users", { ENVIRONMENT: "development", DB: db })).status, 429);
  const big = await (await call("/api/v1/export?limit=99999")).text();
  assert.equal(big.trim().split("\n").length, 201);
  const dump = await (await call("/backups/users_dump.sql?limit=500")).text();
  assert.equal([...dump.matchAll(/INSERT INTO/g)].length, 32);
});

test("dump formatting: SQL uses NULL, CSV uses empty cells, JSONL parses line by line", async () => {
  const sql = await (await call("/backups/users_dump.sql?page=1")).text();
  assert.ok(/, NULL/.test(sql), "sql has NULLs");
  assert.ok(!/'null'/i.test(sql));
  const rows = await (await call("/api/v1/export?limit=200&page=1")).text();
  assert.ok(rows.includes(',"",') || rows.includes(",,") || rows.includes(',""'), "csv has empty cells");
  const jl = (await (await call("/backups/vault_balances.jsonl?page=1")).text()).trim().split("\n");
  assert.equal(jl.length, 32);
  for (const line of jl) assert.ok(JSON.parse(line).btc_bech32.startsWith("bc1q"));
});

test("dashboard explains the why/mission and the intentional decoy vulnerabilities in FR and EN", async () => {
  for (const path of ["/dashboard", "/live"]) {
    const fr = await (await call(path + "?lang=fr")).text();
    const en = await (await call(path + "?lang=en")).text();
    for (const needle of ["Le pourquoi du comment, et le but", "Le problème", "L'id\u00e9e", "Le but", "courtiers de données", "600 000 000", "80 %", "0 CHF",
      "Les « failles » laissées ouvertes exprès (et leur but)", "Ce que cherchent les bots", "Ce que le piège leur sert",
      "Fichiers de configuration exposés", "Sauvegardes publiques", "API sans authentification", "Portails et pistes de reconnaissance",
      "/.env", "/.git/config", "/config.json", "/debug/config", "quenhold_kyc_&lt;semaine&gt;.sql", "custody_export_&lt;semaine&gt;.csv", "vault_balances_&lt;semaine&gt;.jsonl",
      "robots.txt", "/admin", "/login", "Zéro vraie faille", "lecture seule", "trap-grid"]) {
      assert.ok(fr.includes(needle), path + " FR missing " + needle);
    }
    for (const needle of ["The why, the how, and the goal", "The problem", "The idea", "The goal", "data brokers", "600,000,000", "80%", "0 CHF",
      "Intentional decoy &quot;vulnerabilities&quot; (and why)", "What bots look for", "What the trap serves them",
      "Exposed configuration files", "Public backups", "Unauthenticated API", "Portals and reconnaissance trails",
      "/.env", "/.git/config", "/config.json", "/debug/config", "quenhold_kyc_&lt;week&gt;.sql", "custody_export_&lt;week&gt;.csv", "vault_balances_&lt;week&gt;.jsonl",
      "robots.txt", "/admin", "/login", "Zero real vulnerabilities", "read-only", "trap-grid"]) {
      assert.ok(en.includes(needle), path + " EN missing " + needle);
    }
    // existing pieces remain
    for (const html of [fr, en]) {
      for (const needle of ["rotation-badge", "id=\"quota\"", "id=\"activity\"", "id=\"inspect-form\"", "name=\"profile\"", "id=\"copy-prompt\"", "stat-requests", "id=\"mouvement\""]) {
        assert.ok(html.includes(needle), path + " lost " + needle);
      }
      assert.equal((html.match(/class="trap"/g) || []).length, 4);
      assert.ok(html.indexOf('id="pourquoi"') < html.indexOf('id="mouvement"'));
    }
  }
});

// ---------------- v4 storefront, SEO and API/dork magnets ----------------
const STORE_PATHS = ["/", "/about", "/security", "/docs", "/status", "/changelog"];
const BANNED_WORDS = /phantomleak|honeypot|synthetic|fake|vnt_live|example[.]com|[.]invalid/i;
function ldBlocks(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
}
function recordingDb() {
  const writes = [];
  return {
    writes,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async first() { return null; },
            async all() { return { results: [] }; },
            async run() { writes.push({ sql, args }); return { success: true }; }
          };
        }
      };
    }
  };
}

test("v4 storefront pages: 200, unique SEO head, canonical, OpenGraph, JSON-LD, nav and no forbidden words", async () => {
  const titles = new Set();
  for (const p of [...STORE_PATHS, "/login", "/admin"]) {
    const res = await call(p);
    assert.equal(res.status, 200, p);
    assert.match(res.headers.get("content-type"), /text\/html/);
    const html = await res.text();
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    titles.add(title);
    assert.ok(/<meta name="description" content="[^"]{30,}">/.test(html), p + " description");
    assert.ok(html.includes('<meta name="robots" content="index, follow">'), p + " robots");
    const canon = p === "/" ? "https://quenhold.test/" : "https://quenhold.test" + p;
    assert.ok(html.includes('<link rel="canonical" href="' + canon + '">'), p + " canonical");
    for (const og of ["og:title", "og:description", "og:type", "og:url", "og:site_name"]) assert.ok(html.includes('property="' + og + '"'), p + " " + og);
    const ld = ldBlocks(html);
    assert.ok(ld.length >= 1 && ld.every((o) => o["@context"] === "https://schema.org" && o["@type"]), p + " json-ld");
    assert.ok(!BANNED_WORDS.test(html), p + " contains a forbidden word: " + (html.match(BANNED_WORDS) || [])[0]);
    assert.ok(html.includes("Quenhold Digital Custody AG"), p + " brand");
    for (const n of STORE_PATHS) assert.ok(html.includes('href="' + n + '"'), p + " nav link " + n);
    assert.ok(html.includes('href="/login"') && html.includes('href="/docs"') && html.includes('href="/status"'));
  }
  assert.equal(titles.size, STORE_PATHS.length + 2, "unique titles");
  const home = ldBlocks(await (await call("/")).text()).map((o) => o["@type"]);
  assert.ok(home.includes("Organization") && home.includes("WebSite"));
  const docs = ldBlocks(await (await call("/docs")).text()).map((o) => o["@type"]);
  assert.ok(docs.includes("WebAPI"));
  assert.equal((await call("/does-not-exist")).status, 404);
  assert.ok((await (await call("/does-not-exist")).text()).includes('content="noindex"'));
});

test("v4 page content: docs endpoints, status/changelog weekly archive names, breadcrumbs", async () => {
  const wk = rotationKeys(new Date()).week;
  const docs = await (await call("/docs")).text();
  for (const n of ["/api/v1/users", "/api/v1/users/:id", "/api/v1/wallets", "/api/v1/export", "/openapi.json", "/swagger.json", "/backups/"]) assert.ok(docs.includes(n), "docs " + n);
  const status = await (await call("/status")).text();
  assert.ok(status.includes("Weekly archive rotation") && status.includes("/backups/") && status.includes(wk));
  const log = await (await call("/changelog")).text();
  for (const n of ["quenhold_kyc_" + wk + ".sql", "custody_export_" + wk + ".csv", "vault_balances_" + wk + ".jsonl"]) assert.ok(log.includes(n), "changelog " + n);
  const sec = await (await call("/security")).text();
  assert.ok(sec.includes("<!-- archive mirror: /backups/quenhold_kyc_" + wk + ".sql -->"));
  assert.ok(sec.includes("/.well-known/security.txt") && /HSM/.test(sec) && /MPC/.test(sec));
  assert.ok(sec.toLowerCase().includes("nightly") && sec.includes("snapshot"));
  const about = await (await call("/about")).text();
  assert.ok(/Zurich/.test(about) && /Geneva/.test(about) && /[Gg]overnance/.test(about));
  const home = await (await call("/")).text();
  assert.ok(home.includes("custody") && home.includes('href="/login"') && home.includes('href="/docs"') && home.includes('href="/status"'));
  for (const p of ["/docs", "/status", "/changelog"]) assert.ok(/<!-- [^>]*(\/backups\/|\/api\/v1)[^>]*-->/.test(await (await call(p)).text()), p + " comment");
});

test("OpenAPI and Swagger: valid OpenAPI 3.0 JSON with the custody endpoints, no markers", async () => {
  for (const p of ["/openapi.json", "/swagger.json"]) {
    const res = await call(p);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /application\/json/);
    const text = await res.text();
    assert.ok(!BANNED_WORDS.test(text), p + " marker");
    const spec = JSON.parse(text);
    assert.match(spec.openapi, /^3\.0\.\d+$/);
    assert.equal(spec.info.title, "Quenhold Custody API");
    assert.equal(spec.servers[0].url, "https://quenhold.test");
    for (const k of ["/api/v1/users", "/api/v1/users/{id}", "/api/v1/wallets", "/api/v1/export", "/backups/"]) assert.ok(spec.paths[k] && spec.paths[k].get, p + " path " + k);
    const idParam = spec.paths["/api/v1/users/{id}"].get.parameters[0];
    assert.equal(idParam.in, "path");
    assert.equal(idParam.schema.maximum, 600000000);
    for (const [name, sch] of Object.entries(spec.components.schemas)) assert.ok(sch.type, name);
    const refs = [...text.matchAll(/"[$]ref": ?"#\/components\/schemas\/(\w+)"/g)].map((m) => m[1]);
    for (const r of refs) assert.ok(spec.components.schemas[r], "dangling ref " + r);
  }
});

test("openapi.json and swagger.json hits are recorded as a lure hit; storefront pages are not", async () => {
  const db = recordingDb();
  const pending = [];
  const env = { ...ENV, DB: db };
  const c2 = { waitUntil(p) { pending.push(p); } };
  for (const p of ["/openapi.json", "/swagger.json"]) {
    const res = await worker.fetch(new Request("https://quenhold.test" + p), env, c2);
    assert.equal(res.status, 200);
  }
  await Promise.all(pending);
  const breakdowns = db.writes.filter((w) => /INSERT INTO breakdown/.test(w.sql));
  assert.equal(breakdowns.length, 2);
  assert.ok(breakdowns.every((w) => w.args[1] === "openapi_spec"), JSON.stringify(breakdowns.map((w) => w.args)));
  const before = db.writes.length;
  for (const p of STORE_PATHS) await worker.fetch(new Request("https://quenhold.test" + p), env, c2);
  await Promise.all(pending);
  assert.equal(db.writes.length, before, "storefront pages must not write telemetry");
});

test("sitemap.xml is valid XML with every public page and a lastmod of today", async () => {
  const res = await call("/sitemap.xml");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /xml/);
  const xml = await res.text();
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(/^<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">$/m.test(xml) && xml.trim().endsWith("</urlset>"));
  const today = new Date().toISOString().slice(0, 10);
  const entries = [...xml.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g)];
  assert.equal(entries.length, (xml.match(/<url>/g) || []).length);
  assert.equal((xml.match(/<url>/g) || []).length, (xml.match(/<\/url>/g) || []).length);
  assert.ok(entries.every((m) => m[1].startsWith("https://quenhold.test/") && m[2] === today));
  const locs = entries.map((m) => m[1].replace("https://quenhold.test", ""));
  for (const n of ["/", "/about", "/security", "/docs", "/status", "/changelog", "/openapi.json", "/swagger.json", "/backups/"]) assert.ok(locs.includes(n), "sitemap " + n);
  assert.ok(!/&(?!amp;|lt;|gt;|quot;|apos;)/.test(xml));
});

test("robots.txt allows public pages, lists the juicy Disallow paths and points to the origin sitemap", async () => {
  const res = await call("/robots.txt");
  assert.equal(res.status, 200);
  const txt = await res.text();
  assert.ok(/^User-agent: \*$/m.test(txt) && /^Allow: \/$/m.test(txt));
  for (const d of ["/backups/", "/api/v1/export", "/debug/config", "/admin", "/.env", "/.git/config"]) assert.ok(txt.includes("Disallow: " + d), d);
  assert.ok(txt.includes("Sitemap: https://quenhold.test/sitemap.xml"));
  const other = await (await worker.fetch(new Request("https://quenhold.example.invalid/robots.txt"), ENV, ctx)).text();
  assert.ok(other.includes("Sitemap: https://quenhold.example.invalid/sitemap.xml"));
});

test("security.txt follows RFC 9116 with a non-MX contact", async () => {
  const res = await call("/.well-known/security.txt");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/plain/);
  const txt = await res.text();
  assert.ok(/^Contact: mailto:security@quenhold-custody\.workers\.dev$/m.test(txt));
  const exp = txt.match(/^Expires: (\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)$/m);
  assert.ok(exp && Date.parse(exp[1]) > Date.now());
  assert.ok(/^Canonical: https:\/\/quenhold\.test\/\.well-known\/security\.txt$/m.test(txt));
  assert.ok(/^Preferred-Languages: en$/m.test(txt) && !BANNED_WORDS.test(txt));
});

test("login and admin stay passive: failed, nothing echoed, nothing stored", async () => {
  const db = recordingDb();
  const pending = [];
  const env = { ...ENV, DB: db };
  const c2 = { waitUntil(p) { pending.push(p); } };
  for (const p of ["/login", "/admin", "/wp-login.php"]) {
    const res = await worker.fetch(new Request("https://quenhold.test" + p, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "email=victim%40corp.test&password=Sup3rS3cret-pw" }), env, c2);
    assert.equal(res.status, 401);
    const body = await res.text();
    assert.ok(!body.includes("Sup3rS3cret") && !body.includes("victim"));
  }
  await Promise.all(pending);
  assert.ok(db.writes.length > 0);
  assert.ok(!JSON.stringify(db.writes).includes("Sup3rS3cret") && !JSON.stringify(db.writes).includes("victim"));
});

test("v4 keeps the dashboard separate: /live and /dashboard still branded, storefront never mentions it", async () => {
  const live = await (await call("/live")).text();
  assert.ok(live.includes("PhantomLeak") && live.includes("rotation-badge") && live.includes("Intentional decoy") === false);
  const stats = await (await call("/api/dashboard/stats")).json();
  assert.equal(stats.rotationWeek, rotationKeys(new Date()).week);
  for (const p of STORE_PATHS) assert.ok(!/phantomleak/i.test(await (await call(p)).text()), p);
});

test("observatory DA: warm editorial paper, serif headings, forest-teal + burgundy palette, nothing from the Quenhold blue/slate fintech look", async () => {
  const BAD = /#e2ff57|#10110e|#ff5a36|#f59e0b|#eab308|#facc15|#fbbf24|#ffd[0-9a-f]{3}|--acid|yellow|gold/i;
  const QUENHOLD_BLUE = /#1f4fd8|#1e40af|#1d4ed8|#2563eb|#0f1b2d|#4b5a70|#dde3ec|#f6f8fb/i;
  for (const p of ["/dashboard", "/live", "/dashboard?lang=en", "/live?lang=en"]) {
    const html = await (await call(p)).text();
    const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
    assert.ok(css.includes("--bg:#f6f4ef") && css.includes("html { background:var(--bg)"), p + " paper background");
    assert.ok(css.includes("--ink:#18181b") && css.includes("--muted:#57534e") && css.includes("--line:#e4dfd5") && css.includes("--card:#ffffff"), p + " ink / stone / hairline / card");
    assert.ok(css.includes("--accent:#0f5c52") && css.includes("--threat:#9f1239") && css.includes("--bad:#b91c1c") && css.includes("--ok:#047857"), p + " palette");
    assert.ok(/--serif:Georgia/.test(css) && /h1, h2, h3 \{ font-family:var\(--serif\)/.test(css), p + " editorial serif headings");
    assert.ok(css.includes("font-variant-numeric:tabular-nums"), p + " tabular numbers");
    assert.ok(css.includes(".quota.is-looted .quota-fill { background:var(--bad)"), p + " looted colour");
    assert.ok(!BAD.test(html), p + " yellow/neon: " + (html.match(BAD) || [])[0]);
    assert.ok(!QUENHOLD_BLUE.test(html), p + " leaks the Quenhold blue/slate palette: " + (html.match(QUENHOLD_BLUE) || [])[0]);
    assert.ok(!/prefers-color-scheme\s*:\s*dark/.test(html), p + " no dark mode");
    assert.ok(html.includes('<meta name="theme-color" content="#f6f4ef">'), p + " theme-color");
    for (const n of ["rotation-badge", 'id="quota"', 'id="activity"', 'id="inspect-form"', 'name="profile"', 'id="copy-prompt"', 'id="pourquoi"', 'id="failles"', 'id="mouvement"', 'data-set-lang="fr"', 'data-set-lang="en"', "phantomleak-lang"]) {
      assert.ok(html.includes(n), p + " lost " + n);
    }
  }
});

// ---- v5 "qui / quoi": anonymized operator + sanitized path ----
function ctxDb(activityRows = []) {
  const writes = [];
  return {
    writes,
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async first() { return null; },
            async all() {
              if (/FROM activity/.test(sql)) return { results: activityRows };
              return { results: [] };
            },
            async run() { writes.push({ sql, args }); return { success: true }; }
          };
        }
      };
    }
  };
}
async function hitAndRecord(path, { cf, headers } = {}, activityRows = []) {
  const db = ctxDb(activityRows);
  const pending = [];
  const req = new Request("https://quenhold.test" + path, { headers: { "cf-connecting-ip": "203.0.113.77", "x-forwarded-for": "198.51.100.9", ...(headers || {}) } });
  if (cf) Object.defineProperty(req, "cf", { value: cf });
  const res = await worker.fetch(req, { ...ENV, DB: db }, { waitUntil(p) { pending.push(p); } });
  await Promise.all(pending);
  return { res, db, inserts: db.writes.filter((w) => /INSERT INTO activity/.test(w.sql)) };
}

test("asn_org extraction: public ASN organization (+ AS number when short), fallback AS<num> / Unknown, 48 chars max", () => {
  const mk = (cf) => ({ cf });
  assert.equal(operatorOf(mk({ asOrganization: "Amazon.com", asn: 16509 })), "Amazon.com (AS16509)");
  assert.equal(operatorOf(mk({ asOrganization: "Hetzner Online GmbH", asn: 24940 })), "Hetzner Online GmbH (AS24940)");
  assert.equal(operatorOf(mk({ asOrganization: "Google LLC" })), "Google LLC");
  assert.equal(operatorOf(mk({ asn: 14061 })), "AS14061");
  assert.equal(operatorOf(mk({})), "Unknown");
  assert.equal(operatorOf({}), "Unknown");
  const long = operatorOf(mk({ asOrganization: "A very long network operator organization name that exceeds the limit", asn: 1234 }));
  assert.ok(long.length <= 48, long);
  const ctrl = operatorOf(mk({ asOrganization: "Evil\u0000<script>\nOrg", asn: 1 }));
  assert.ok(!/[\u0000-\u001f<>]/.test(ctrl), ctrl);
});

test("path sanitization: pathname only, query strings and fragments (tokens, passwords, emails) stripped, control chars removed, 64 chars max", () => {
  assert.equal(cleanPath("/.env"), "/.env");
  assert.equal(cleanPath("/.env?token=SECRET123&email=bob%40mail.test"), "/.env");
  assert.equal(cleanPath("/login?password=Sup3rS3cret#frag"), "/login");
  assert.equal(cleanPath("/a\u0000b\u001fc"), "/abc");
  assert.equal(cleanPath(""), "/");
  const long = cleanPath("/" + "x".repeat(200));
  assert.ok(long.length <= 64, String(long.length));
  assert.equal(new URL("https://quenhold.test/backups/quenhold_kyc_2026-W50.sql?sig=abc").pathname, "/backups/quenhold_kyc_2026-W50.sql");
});

test("enhanced UA classifier labels scanners, bots and HTTP clients with short clean labels", () => {
  const cases = [
    ["urlscan.io bot", "urlscan"], ["Mozilla/5.0 (compatible; CensysInspect/1.1)", "Censys"], ["Mozilla/5.0 (compatible; Shodan)", "Shodan"],
    ["Nuclei - Open-source project", "Nuclei"], ["Mozilla/5.0 zgrab/0.x", "zgrab"], ["sqlmap/1.7", "sqlmap"], ["Mozilla/5.00 (Nikto/2.1.6)", "Nikto"],
    ["Mozilla/5.0 (compatible; Nmap Scripting Engine)", "Nmap"], ["masscan/1.3", "Masscan"], ["Fuzz Faster U Fool v2.1.0-dev", "ffuf"],
    ["gobuster/3.6", "gobuster"], ["Mozilla/5.0 (Windows NT 10.0) dirsearch/0.4.3", "dirsearch"], ["WPScan v3.8.25", "WPScan"],
    ["Go-http-client/1.1", "Go-http-client"], ["python-requests/2.31.0", "python-requests"], ["python-httpx/0.27.0", "httpx"], ["Python/3.11 aiohttp/3.9.1", "aiohttp"],
    ["curl/8.5.0", "curl"], ["Wget/1.21.4", "wget"],
    ["Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0 Safari/537.36", "HeadlessChrome"],
    ["Mozilla/5.0 Playwright", "Playwright"], ["Mozilla/5.0 Puppeteer", "Puppeteer"],
    ["Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", "Googlebot"], ["Mozilla/5.0 (compatible; bingbot/2.0)", "Bingbot"],
    ["Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2)", "GPTBot"], ["Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0)", "ClaudeBot"],
    ["Mozilla/5.0 (compatible; Bytespider)", "Bytespider"], ["Mozilla/5.0 (compatible; AhrefsBot/7.0)", "AhrefsBot"], ["Mozilla/5.0 (compatible; SemrushBot/7~bl)", "SemrushBot"],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36", "Chrome"],
    ["", "inconnu"]
  ];
  for (const [ua, want] of cases) {
    const got = uaFamily(ua);
    assert.equal(got, want, ua + " -> " + got);
    assert.ok(/^[A-Za-z0-9 ._\-/]{1,32}$/.test(got), "clean label " + got);
  }
});

test("activity insert stores asn_org + sanitized path and never an IP address or query secret", async () => {
  const { res, inserts } = await hitAndRecord("/.env?token=SECRET123&password=hunter2", { cf: { country: "DE", asOrganization: "Hetzner Online GmbH", asn: 24940 }, headers: { "user-agent": "python-requests/2.31.0" } });
  assert.equal(res.status, 200);
  assert.equal(inserts.length, 1);
  const { sql, args } = inserts[0];
  assert.match(sql, /asn_org, path\)/);
  assert.equal(args.length, 9);
  assert.equal(args[3], "python-requests");
  assert.equal(args[7], "Hetzner Online GmbH (AS24940)");
  assert.equal(args[8], "/.env");
  const all = JSON.stringify(inserts);
  for (const bad of ["203.0.113.77", "198.51.100.9", "SECRET123", "hunter2"]) assert.ok(!all.includes(bad), "must not store " + bad);
  const local = await hitAndRecord("/openapi.json");
  assert.equal(local.inserts[0].args[7], "Unknown");
  assert.equal(local.inserts[0].args[8], "/openapi.json");
});

test("/api/dashboard/stats exposes asn_org, path and top_operators; older NULL rows stay graceful", async () => {
  const rows = [
    { id: 3, ts: "2026-12-13T16:00:00.000Z", lure: "env_file", country: "DE", ua: "Nuclei", identities: 0, bytes: 400, dump: 0, asn_org: "Hetzner Online GmbH (AS24940)", path: "/.env" },
    { id: 2, ts: "2026-12-13T15:59:00.000Z", lure: "probe", country: "US", ua: "urlscan", identities: 0, bytes: 7000, dump: 0, asn_org: "Amazon.com (AS16509)", path: "/wp-login.php" },
    { id: 1, ts: "2026-12-13T15:00:00.000Z", lure: "probe", country: "CH", ua: "Chrome", identities: 0, bytes: 7000, dump: 0, asn_org: null, path: null }
  ];
  const db = ctxDb(rows);
  const j = await (await worker.fetch(new Request("https://quenhold.test/api/dashboard/stats"), { ...ENV, DB: db }, ctx)).json();
  assert.equal(j.activity.length, 3);
  assert.equal(j.activity[0].asn_org, "Hetzner Online GmbH (AS24940)");
  assert.equal(j.activity[0].path, "/.env");
  assert.equal(j.activity[2].asn_org, null);
  assert.equal(j.activity[2].path, null);
  assert.ok(Array.isArray(j.top_operators) && j.top_operators.length === 2);
  assert.ok(j.top_operators.every((o) => o.label && o.count === 1));
  for (const lang of ["fr", "en"]) {
    for (const p of ["/live", "/dashboard"]) {
      const html = await (await worker.fetch(new Request("https://quenhold.test" + p + "?lang=" + lang), { ...ENV, DB: db }, ctx)).text();
      assert.ok(html.includes('<code class="feed-path">/.env</code>'), p + lang + " path chip");
      assert.ok(html.includes('<span class="feed-op">Hetzner Online GmbH (AS24940)</span>'), p + lang + " operator");
      assert.ok(html.includes("/wp-login.php"));
      assert.ok(html.includes('id="operators"'));
      assert.ok(html.includes('id="feed-note"'));
      assert.ok(html.includes(lang === "fr" ? "Aucune adresse IP" : "No IP address is stored"));
      assert.ok(html.includes(".feed-path {") && html.includes("@media (max-width:720px)"));
      assert.ok(!html.includes("null</code>") && !html.includes(">null<"));
      assert.ok(!/#facc15|yellow|#10110e/i.test(html));
    }
  }
});


// ---- v5 observatory: header, analytics blocks, classification, API ----
const NOW = Date.now();
const iso = (msAgo) => new Date(NOW - msAgo).toISOString();
const OBS_ROWS = [
  { ts: iso(60e3), lure: "env_file", country: "DE", ua: "Nuclei", identities: 0, bytes: 400, dump: 0, asn_org: "Hetzner Online GmbH (AS24940)", path: "/.env" },
  { ts: iso(2 * 60e3), lure: "probe", country: "DK", ua: "Chrome", identities: 0, bytes: 7000, dump: 0, asn_org: "Imad Nabil Daher (AS213693)", path: "/tg.php" },
  { ts: iso(3 * 60e3), lure: "probe", country: "DK", ua: "Chrome", identities: 0, bytes: 7000, dump: 0, asn_org: "Imad Nabil Daher (AS213693)", path: "/tg.php" },
  { ts: iso(4 * 60e3), lure: "probe", country: "DK", ua: "Chrome", identities: 0, bytes: 7000, dump: 0, asn_org: "Imad Nabil Daher (AS213693)", path: "/bot.js" },
  { ts: iso(5 * 60e3), lure: "sql_dump", country: "US", ua: "curl", identities: 32, bytes: 30000, dump: 1, asn_org: "Amazon.com (AS16509)", path: "/backups/quenhold_kyc_2026-W50.sql" },
  { ts: iso(6 * 60e3), lure: "probe", country: "US", ua: "GPTBot", identities: 0, bytes: 500, dump: 0, asn_org: "Microsoft Corporation (AS8075)", path: "/robots.txt" },
  { ts: iso(7 * 60e3), lure: "probe", country: "CH", ua: "python-requests", identities: 0, bytes: 500, dump: 0, asn_org: null, path: "/server.php" },
  { ts: iso(30 * 3600e3), lure: "openapi_spec", country: "NL", ua: "Go-http-client", identities: 0, bytes: 3000, dump: 0, asn_org: "DigitalOcean, LLC (AS14061)", path: "/openapi.json" }
];
async function statsOf(rows, counters = {}, lang = "fr") {
  const db = {
    prepare(sql) {
      return { bind() { return {
        async first() { return null; },
        async all() {
          if (/FROM counters/.test(sql)) return { results: Object.entries(counters).map(([key, n]) => ({ key, n })) };
          if (/FROM activity/.test(sql)) return { results: rows };
          return { results: [] };
        },
        async run() { return { success: true }; }
      }; } };
    }
  };
  const res = await worker.fetch(new Request("https://quenhold.test/api/dashboard/stats?lang=" + lang), { ...ENV, DB: db }, ctx);
  return res.json();
}

test("bot profile classification: path, lure and UA map to the six press-readable profiles", () => {
  assert.equal(classifyHit({ path: "/tg.php", lure: "probe", ua: "Chrome" }), "phishing_tg");
  for (const p of ["/bot.js", "/sendmail.php", "/js/config.js", "/js/send.js", "/assets/js/config.js", "/static/config.js", "/static/script.js", "/ajax.php", "/process.php", "/action.php", "/handler.php", "/webhook.php", "/notify.php", "/sendto.php", "/token.js", "/settings.js", "/telegram/send.php", "/js/telegram.js", "/config.php", "/api.php", "/app.js"]) assert.equal(classifyHit({ path: p, lure: "probe", ua: "Chrome" }), "phishing_tg", p);
  for (const p of ["/.env", "/.git/config", "/config.json", "/debug/config", "/wp-login.php", "/phpmyadmin"]) assert.equal(classifyHit({ path: p, lure: "probe", ua: "Chrome" }), "secrets_vuln", p);
  for (const ua of ["Nuclei", "Nikto", "sqlmap", "WPScan", "Censys", "Shodan"]) assert.equal(classifyHit({ path: "/", lure: "probe", ua }), "secrets_vuln", ua);
  assert.equal(classifyHit({ path: "/backups/quenhold_kyc_2026-W50.sql", lure: "sql_dump", ua: "Chrome", dump: 1 }), "data_api");
  for (const p of ["/api/v1/users", "/api/v1/export", "/openapi.json", "/swagger.json", "/backups/custody_export_2026-W50.csv", "/backups/vault_balances_2026-W50.jsonl"]) assert.equal(classifyHit({ path: p, lure: "probe", ua: "Chrome" }), "data_api", p);
  for (const ua of ["GPTBot", "ClaudeBot", "Bytespider", "Googlebot", "Bingbot", "AhrefsBot", "SemrushBot", "urlscan"]) assert.equal(classifyHit({ path: "/robots.txt", lure: "probe", ua }), "crawlers", ua);
  for (const ua of ["curl", "python-requests", "Go-http-client", "httpx", "HeadlessChrome"]) assert.equal(classifyHit({ path: "/", lure: "probe", ua }), "clients", ua);
  assert.equal(classifyHit({ path: "/foo/bar", lure: "probe", ua: "Chrome" }), "other");
  assert.equal(classifyHit({ path: null, lure: "env_file", ua: "Chrome" }), "secrets_vuln", "old rows without a path fall back on the lure");
  assert.equal(pathCategory("/tg.php"), "phishing");
  assert.equal(pathCategory("/.env"), "config");
  assert.equal(pathCategory("/backups/x.sql"), "backup");
  assert.equal(pathCategory("/api/v1/users"), "api");
  assert.equal(pathCategory("/wp-login.php"), "recon");
  assert.equal(pathCategory("/"), "recon");
});

test("/api/dashboard/stats: timeseries, top_paths, bot_profiles, performance, weekly_ledger are computed from the activity window", async () => {
  const j = await statsOf(OBS_ROWS);
  assert.equal(j.timeseries.hourly24h.length, 24);
  assert.equal(j.timeseries.daily14d.length, 14);
  assert.equal(j.timeseries.hourly24h.reduce((a, h) => a + h.requests, 0), 7, "7 rows are inside the last 24 h");
  assert.equal(j.timeseries.hourly24h.reduce((a, h) => a + h.dumps, 0), 1);
  assert.equal(j.timeseries.hourly24h.reduce((a, h) => a + h.identities, 0), 32);
  for (const h of j.timeseries.hourly24h) assert.ok(h.t && h.label && h.tick && Number.isInteger(h.requests));
  assert.equal(j.timeseries.daily14d.at(-1).t, new Date().toISOString().slice(0, 10));

  assert.ok(Array.isArray(j.top_paths) && j.top_paths.length >= 6);
  assert.deepEqual(Object.keys(j.top_paths[0]).slice(0, 4), ["path", "count", "share", "category"]);
  assert.equal(j.top_paths[0].path, "/tg.php");
  assert.equal(j.top_paths[0].count, 2);
  assert.equal(j.top_paths[0].category, "phishing");
  assert.ok(j.top_paths.every((p, i, a) => i === 0 || a[i - 1].count >= p.count));
  assert.ok(Math.abs(j.top_paths.reduce((a, p) => a + p.share, 0) - 100) < 1);
  const cats = Object.fromEntries(j.top_paths.map((p) => [p.path, p.category]));
  assert.equal(cats["/.env"], "config");
  assert.equal(cats["/backups/quenhold_kyc_2026-W50.sql"], "backup");
  assert.equal(cats["/openapi.json"], "api");
  assert.equal(cats["/robots.txt"], "recon");

  assert.equal(j.bot_profiles.length, 6);
  const prof = Object.fromEntries(j.bot_profiles.map((b) => [b.key, b]));
  assert.equal(prof.phishing_tg.count, 3);
  assert.equal(prof.secrets_vuln.count, 1);
  assert.equal(prof.data_api.count, 2);
  assert.equal(prof.crawlers.count, 1);
  assert.equal(prof.clients.count, 1);
  assert.equal(prof.other.count, 0);
  assert.ok(j.bot_profiles.every((b) => b.labelFr && b.labelEn && typeof b.share === "number"));
  assert.equal(prof.phishing_tg.labelFr, "Scanners phishing & Telegram");
  assert.equal(prof.data_api.labelEn, "Database & API harvesters");
  assert.equal(j.bot_profiles[0].key, "phishing_tg");
  assert.equal(j.bot_profiles.reduce((a, b) => a + b.count, 0), OBS_ROWS.length);

  const p = j.performance;
  for (const k of ["conversionRate", "avgPerHour24h", "peakHour24h", "uniqueOperators", "uniqueCountries"]) assert.ok(k in p, k);
  assert.equal(p.uniqueOperators, 5);
  assert.equal(p.uniqueCountries, 5);
  assert.equal(p.avgPerHour24h, Math.round(7 / 24 * 10) / 10);
  assert.ok(p.peakHour24h.requests >= 1);
  assert.equal(p.rotationWeek, rotationKeys(new Date()).week);
  assert.match(p.nextWeek, /^\d{4}-W\d{2}$/);
  assert.notEqual(p.nextWeek, p.rotationWeek);
  assert.ok(Date.parse(p.nextRolloverUtc) > Date.now());
  assert.equal(new Date(p.nextRolloverUtc).getUTCDay(), 1);

  assert.ok(Array.isArray(j.weekly_ledger) && j.weekly_ledger.length >= 1);
  assert.equal(j.weekly_ledger.find((w) => w.active).week, rotationKeys(new Date()).week);
  assert.deepEqual(Object.keys(j.weekly_ledger[0]).slice(0, 5), ["week", "requests", "dumps", "identities", "active"]);
  assert.equal(j.weekly_ledger.filter((w) => w.active).length, 1);
});

test("conversion rate is 0 (and explained) while only recon probes were seen; non-zero once dumps are served", async () => {
  const j0 = await statsOf([], { requests: 120, dumps: 0 });
  assert.equal(j0.performance.conversionRate, 0);
  const fr = await (await call("/live?lang=fr")).text();
  assert.ok(fr.includes("seules des sondes de reconnaissance"), "0 % explanation FR");
  const en = await (await call("/live?lang=en")).text();
  assert.ok(en.includes("only reconnaissance probes"), "0% explanation EN");
  const j1 = await statsOf(OBS_ROWS, { requests: 200, dumps: 5 });
  assert.equal(j1.performance.conversionRate, 2.5);
});

test("daily series and weekly ledger come from the exact day counters, current week always listed", async () => {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const d3 = new Date(NOW - 3 * 864e5).toISOString().slice(0, 10);
  const old = "2026-11-02";
  const j = await statsOf([], {
    requests: 1000, dumps: 7, identities: 900,
    ["day:" + today + ":hits"]: 40, ["day:" + today + ":dumps"]: 2, ["day:" + today + ":identities"]: 64,
    ["day:" + d3 + ":hits"]: 25,
    ["day:" + old + ":hits"]: 11, ["day:" + old + ":dumps"]: 1, ["day:" + old + ":identities"]: 32
  });
  const last = j.timeseries.daily14d.at(-1);
  assert.deepEqual([last.requests, last.dumps, last.identities], [40, 2, 64]);
  assert.equal(j.timeseries.daily14d.find((d) => d.t === d3).requests, 25);
  const wk = rotationKeys(now).week;
  const cur = j.weekly_ledger.find((w) => w.week === wk);
  assert.ok(cur && cur.active && cur.requests >= 40 && cur.dumps >= 2 && cur.identities >= 64);
  const oldWeek = j.weekly_ledger.find((w) => w.week === rotationKeys(new Date(old + "T12:00:00Z")).week);
  assert.ok(oldWeek && !oldWeek.active && oldWeek.requests === 11 && oldWeek.dumps === 1 && oldWeek.identities === 32);
  const empty = await statsOf([]);
  assert.equal(empty.weekly_ledger.length, 1);
  assert.equal(empty.weekly_ledger[0].week, wk);
  assert.equal(empty.weekly_ledger[0].dumps, 0);
  assert.equal(empty.weekly_ledger[0].active, true);
});

test("stats API stays backward compatible for the Veille PhantomLeak routine", async () => {
  const j = await statsOf(OBS_ROWS, { requests: 50, dumps: 1, identities: 32, bytes: 1234 });
  for (const k of ["requests", "dumps", "identities", "bytes", "uniqueEstimate", "reservoir", "requestsLabel", "dumpsLabel", "identitiesLabel", "bytesLabel", "rotationWeek", "rotationMonth", "rotationBadge", "quota", "countries", "lures", "userAgents", "activity", "top_operators", "empty"]) assert.ok(k in j, "missing " + k);
  assert.equal(j.requests, 50);
  assert.equal(j.dumps, 1);
  assert.equal(j.identities, 32);
  assert.equal(j.quota.dailyLimit, 85000);
  assert.equal(typeof j.quota.reached, "boolean");
  assert.ok(j.activity.length === OBS_ROWS.length && j.activity[0].path === "/.env" && j.activity[0].asn_org);
  assert.ok(j.top_operators.length >= 1 && j.top_operators[0].label && j.top_operators[0].count >= 1);
  const en = await statsOf(OBS_ROWS, {}, "en");
  assert.equal(en.bot_profiles[0].label, "Phishing & Telegram scanners");
  assert.equal(en.top_paths[0].categoryLabel, "Phishing/TG");
  assert.equal(en.weekly_ledger.find((w) => w.active).statusLabel, "Active");
  const fr = await statsOf(OBS_ROWS, {}, "fr");
  assert.equal(fr.bot_profiles[0].label, "Scanners phishing & Telegram");
  assert.equal(fr.weekly_ledger.find((w) => w.active).statusLabel, "Active");
});

test("unified header: one canonical page on /live and /dashboard, five section anchors, no duplicate Live/Tableau links", async () => {
  for (const lang of ["fr", "en"]) {
    const pages = {};
    for (const p of ["/live", "/dashboard"]) {
      const res = await call(p + "?lang=" + lang);
      assert.equal(res.status, 200, p);
      pages[p] = await res.text();
    }
    assert.equal((await call("/dashboard")).status, 200);
    assert.equal((await call("/live")).status, 200);
    for (const [p, html] of Object.entries(pages)) {
      const header = html.match(/<header class="top"[\s\S]*?<\/header>/)[0];
      assert.ok(!/href="\/?(?:live|dashboard)/.test(header), p + " header must not link /live or /dashboard");
      assert.ok(!/href="\/(?:live|dashboard)/.test(html), p + " no duplicate /live vs /dashboard links anywhere");
      assert.ok(!/Tableau de bord<|>Dashboard</.test(header), p + " no 'Tableau de bord' / 'Dashboard' link");
      const anchors = header.match(/<nav class="sections"[\s\S]*?<\/nav>/)[0].match(/href="#[a-z]+"/g);
      assert.deepEqual(anchors, ['href="#overview"', 'href="#traffic"', 'href="#actors"', 'href="#log"', 'href="#methodology"']);
      for (const id of ["overview", "traffic", "actors", "log", "methodology"]) assert.ok(html.includes('id="' + id + '"'), p + " missing section #" + id);
      assert.ok(html.includes("PhantomLeak") && header.includes(lang === "fr" ? "Observatoire public" : "Public Observatory"));
      assert.ok(header.includes(lang === "fr" ? "EN LIGNE" : "LIVE"));
      for (const label of lang === "fr" ? ["Vue d\u2019ensemble", "Trafic", "Acteurs", "Journal", "M\u00e9thodologie"] : ["Overview", "Traffic", "Actors", "Live Log", "Methodology"]) assert.ok(header.includes(">" + label + "<"), p + " nav " + label);
      assert.ok(html.includes('<link rel="canonical" href="https://quenhold.test/live">'));
    }
    const strip = (h) => h.replace(/data-live="\d"/, "");
    assert.equal(strip(pages["/live"]), strip(pages["/dashboard"]), "same canonical observatory page (" + lang + ")");
  }
});

test("FR/EN switcher: identical fixed-size markup in both languages, only aria-pressed moves, never wraps or shifts", async () => {
  const sw = async (p) => (await (await call(p)).text()).match(/<nav class="lang-switch"[\s\S]*?<\/nav>/)[0];
  const fr = await sw("/live?lang=fr");
  const en = await sw("/live?lang=en");
  const norm = (h) => h.replace(/aria-pressed="(true|false)"/g, "aria-pressed=X").replace(/aria-label="[^"]*"/, "");
  assert.equal(norm(fr), norm(en));
  assert.ok(/data-set-lang="fr" href="\?lang=fr" aria-pressed="true"/.test(fr) && /data-set-lang="en" href="\?lang=en" aria-pressed="false"/.test(fr));
  assert.ok(/data-set-lang="en" href="\?lang=en" aria-pressed="true"/.test(en));
  assert.equal((fr.match(/<a /g) || []).length, 2);
  const page = await (await call("/live")).text();
  const css = page.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.ok(css.includes("grid-template-columns:auto 1fr auto"), "3-zone sticky header grid");
  assert.ok(/header\.top \{ position:sticky; top:0/.test(css));
  assert.ok(/\.lang-switch \{[^}]*grid-area:lang;[^}]*justify-self:end;[^}]*grid-template-columns:44px 44px;[^}]*width:90px/.test(css), "fixed-width segmented FR|EN");
  assert.ok(/\.lang-switch a \{[^}]*width:44px/.test(css) && !/\.lang-switch a\[aria-pressed='true'\] \{[^}]*(font-weight|padding|width)/.test(css), "pressed state only recolours");
  assert.ok(/grid-template-areas:'brand lang' 'nav nav'/.test(css), "mobile keeps FR|EN top-right");
  assert.equal(page.split("data-set-lang=").length - 1, 2, "a single FR|EN switch on the page");
});

test("observatory blocks are rendered server-side in FR and EN (chart, paths, profiles, KPI strip, ledger)", async () => {
  for (const lang of ["fr", "en"]) {
    const html = await (await worker.fetch(new Request("https://quenhold.test/live?lang=" + lang), { ...ENV, DB: ctxDb(OBS_ROWS) }, ctx)).text();
    const T = lang === "fr"
      ? ["Observatoire PhantomLeak", "Trafic dans le temps", "Chemins les plus vis\u00e9s", "Profils des bots et scanners", "Top pays", "Top op\u00e9rateurs r\u00e9seau (ASN)", "Rendement du pi\u00e8ge et rotation", "Taux de capture", "Rythme d\u2019activit\u00e9", "Volume servi", "Rotation active", "Registre des rotations hebdomadaires", "Fausses identit\u00e9s", "Journal en direct", "Inspecteur de fausse identit\u00e9", "M\u00e9thodologie et presse", "Scanners phishing &amp; Telegram", "Scanners de secrets &amp; failles web", "Aspirateurs de bases &amp; API", "Crawlers IA &amp; indexeurs", "Scripts &amp; clients automatis\u00e9s", "14 jours", "Archiv\u00e9e"]
      : ["PhantomLeak Observatory", "Activity Over Time", "Most Probed Paths", "Bot &amp; Scanner Profiles", "Top countries", "Top network operators (ASN)", "Trap Metrics &amp; Rotation Ledger", "Capture rate", "Activity rhythm", "Volume served", "Active rotation", "Weekly Rotation Ledger", "Fake Identities", "Live Activity Log", "Fake Identity Inspector", "Methodology &amp; Press", "Phishing &amp; Telegram scanners", "Secrets &amp; web-vulnerability scanners", "Database &amp; API harvesters", "AI crawlers &amp; indexers", "Scripts &amp; automated clients", "14 days"];
    for (const needle of T) {
      if (/Archiv|Archived/.test(needle)) continue;
      assert.ok(html.includes(needle), lang + " missing " + needle);
    }
    assert.equal((html.replace(/<script[\s\S]*?<\/script>/g, "").match(/<svg class="chart-svg"/g) || []).length, 2, "two inline SVG charts (24 h, 14 d)");
    assert.ok(/<svg class="chart-svg"[\s\S]*?<title>[^<]+<\/title>/.test(html), "tooltips via <title>");
    assert.ok(html.includes('data-range="hourly"') && html.includes('data-range="daily"'));
    assert.ok(html.includes('<code class="path">/tg.php</code>') && html.includes('<span class="tag phishing">Phishing/TG</span>'));
    assert.ok(html.includes('<span class="tag status-active">Active</span>'));
    assert.ok(html.includes('id="perf-conv"') && html.includes('id="perf-rate"') && html.includes('id="perf-vol"') && html.includes('id="perf-rot"'));
    assert.ok(html.includes("80%") && html.includes(rotationKeys(new Date()).week));
    assert.ok(!/<script[^>]+src=|<link[^>]+stylesheet|@import|https?:\/\/(?:cdn|fonts|unpkg|cdnjs)/i.test(html), "zero external JS/CSS");
    const main = html.match(/<main[\s\S]*?<\/main>/)[0].replace(/<textarea[\s\S]*?<\/textarea>/g, "").replace(/<script[\s\S]*?<\/script>/g, "");
    assert.ok(!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(main), "no emojis in the UI");
  }
});

test("zero IP leakage on the observatory and storefront stays free of PhantomLeak", async () => {
  const IPV4 = /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?![\d.])/;
  const { res, db } = await hitAndRecord("/tg.php?token=SECRET", { cf: { country: "DK", asOrganization: "Imad Nabil Daher", asn: 213693 }, headers: { "user-agent": "Mozilla/5.0 Chrome/120" } });
  assert.equal(res.status, 404);
  const all = JSON.stringify(db.writes);
  for (const bad of ["203.0.113.77", "198.51.100.9", "SECRET"]) assert.ok(!all.includes(bad), bad);
  const j = await statsOf(OBS_ROWS);
  assert.ok(!IPV4.test(JSON.stringify(j)), "no IPv4 in /api/dashboard/stats");
  for (const p of ["/live?lang=fr", "/live?lang=en", "/dashboard"]) {
    const html = await (await worker.fetch(new Request("https://quenhold.test" + p), { ...ENV, DB: ctxDb(OBS_ROWS) }, ctx)).text();
    const visible = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<textarea[\s\S]*?<\/textarea>/g, "");
    assert.ok(!IPV4.test(visible), p + " shows an IPv4 address: " + (visible.match(IPV4) || [])[0]);
  }
  for (const p of STORE_PATHS.concat(["/"])) {
    const r = await call(p);
    assert.equal(r.status, 200, p);
    assert.ok(!/phantom\s*leak|honeypot|pot de miel|observatoire|observatory/i.test(await r.text()), "storefront " + p + " must not mention PhantomLeak");
  }
});

test("storefront keeps its own corporate blue DA, untouched by the observatory theme", async () => {
  const html = await (await call("/")).text();
  assert.ok(/#1f4fd8/i.test(html), "Quenhold blue still on the storefront");
  assert.ok(!/#0f5c52|#9f1239|#f6f4ef|#115e59|--threat|--serif/.test(html), "observatory palette must not leak to the storefront");
});

test("activity pruning keeps a keeps 3000 rows (2000 analysed) and prunes only occasionally (fewer writes per hit)", async () => {
  const origRandom = Math.random;
  try {
    Math.random = () => 0.5;
    const a = await hitAndRecord("/.env");
    assert.equal(a.db.writes.filter((w) => /DELETE FROM activity/.test(w.sql)).length, 0);
    Math.random = () => 0.001;
    const b = await hitAndRecord("/.env");
    const del = b.db.writes.filter((w) => /DELETE FROM activity/.test(w.sql));
    assert.equal(del.length, 1);
    assert.match(del[0].sql, /3000/);
  } finally { Math.random = origRandom; }
});

// SHA-256 of each storefront page as served by the previous (v4) bundle, after normalising the
// weekly-rotation tokens (ISO week labels such as 2026-W50 and ISO dates such as 2026-12-07).
const V4_STOREFRONT_SHA256 = {
  "/": "294b3e6158e62b3c33138d91ff7bdc76747b0e9fe44706813b5da51c3659a724",
  "/about": "f1ca023f25ff44596a4558f3a6892c8402e559e0a4c5278d7be282ade20a2aaf",
  "/security": "358f0ec21c0a32eed735f96817255c89f23e5158cc95e19fd1bd725ede098b02",
  "/docs": "90db67e8aa3cdb6221a50c179f3fa6f90dd36dbdc9efa23b0412705aa20add8b",
  "/status": "7774862e77a15a8a707b011c6a5a7787cf0890a4b87ae2438722567ecea722b3",
  "/changelog": "a4d2370274caa4bbb2a82f7f931dc9d7ac99311ec7101953c06273684f164204"
};
const normaliseWeeklyTokens = (html) => html.replace(/\d{4}-W\d{2}/g, "YYYY-Www").replace(/\d{4}-\d{2}-\d{2}/g, "YYYY-MM-DD");

test("storefront pages are byte-identical to the previous (v4) bundle: the observatory rewrite never touched them", async () => {
  const { createHash } = await import("node:crypto");
  const env = { ENVIRONMENT: "development", DAILY_SOFT_LIMIT: "85000" };
  for (const p of ["/"].concat(STORE_PATHS)) {
    const a = await worker.fetch(new Request("https://quenhold.test" + p), env, ctx);
    assert.equal(a.status, 200, p);
    const digest = createHash("sha256").update(normaliseWeeklyTokens(await a.text())).digest("hex");
    assert.equal(digest, V4_STOREFRONT_SHA256[p], p + " changed");
  }
});

// ---- v6 classic backup/export aliases and Nginx-style open directories ----
const SQL_ALIASES = ["/backup.sql", "/dump.sql", "/database.sql", "/db.sql", "/users.sql", "/data.sql", "/prod.sql", "/export.sql", "/clients.sql", "/customers.sql", "/kyc.sql", "/backups/legacy.sql", "/dumps/full.sql", "/exports/prod.sql", "/sql/db.sql", "/backup/x.sql"];
const CSV_ALIASES = ["/users.csv", "/clients.csv", "/customers.csv", "/export.csv", "/contacts.csv", "/backup.csv", "/data.csv", "/accounts.csv", "/backups/people.csv", "/backup/people.csv", "/dumps/people.csv", "/exports/people.csv"];
const JSONL_ALIASES = ["/export.jsonl", "/users.jsonl", "/clients.jsonl", "/backup.jsonl", "/data.jsonl", "/exports/rows.jsonl"];
const JSON_ALIASES = ["/users.json", "/clients.json", "/customers.json", "/export.json", "/dump.json", "/backup.json", "/data.json", "/dumps/rows.json"];
const API_ALIASES = ["/api/users", "/api/clients", "/api/customers", "/api/export", "/api/v1/customers", "/v1/users", "/v2/users"];
const MARKER = /[$]synthetic[$]|SNTX|synthetic|fake|vnt_live|-syn\b|syn"|syn,|syn\n/i;

function assertCleanDump(body, p) {
  assert.ok(!MARKER.test(body), "marker in " + p);
  assert.ok(!/example[.](?:com|org|net)|[.]invalid|[.]example\b|synthetic-placeholder/i.test(body), "example/invalid in " + p);
  const allowed = new Set(MAIL_DOMAINS);
  for (const m of body.matchAll(/[A-Za-z0-9._-]+@([a-z0-9.-]+)/g)) {
    assert.ok(allowed.has(m[1]), "email domain " + m[1] + " in " + p);
    assert.ok(!CONSUMER.test("@" + m[1]), p);
  }
}

test("classic SQL/CSV/JSONL/JSON/API aliases return poisoned dumps with identities and dump=1", async () => {
  const cases = [
    ...SQL_ALIASES.map((p) => ({ p, lure: "sql_dump", type: "application/sql", attach: true })),
    ...CSV_ALIASES.map((p) => ({ p, lure: "csv_export", type: "text/csv", attach: true })),
    ...JSONL_ALIASES.map((p) => ({ p, lure: "jsonl_export", type: "application/x-ndjson", attach: true })),
    ...JSON_ALIASES.map((p) => ({ p, lure: "api_export", type: "application/json", attach: false, array: true })),
    ...API_ALIASES.map((p) => ({ p, lure: "api_export", type: "application/json", attach: false, list: true }))
  ];
  for (const c of cases) {
    const { res, inserts } = await hitAndRecord(c.p);
    assert.equal(res.status, 200, c.p);
    assert.ok(String(res.headers.get("content-type") || "").includes(c.type), c.p + " type");
    const file = c.p.split("/").pop();
    if (c.attach) assert.equal(res.headers.get("content-disposition"), 'attachment; filename="' + file + '"', c.p);
    else assert.equal(res.headers.get("content-disposition"), null, c.p);
    const body = await res.text();
    assertCleanDump(body, c.p);
    if (c.array) {
      const rows = JSON.parse(body);
      assert.ok(Array.isArray(rows) && rows.length > 0, c.p);
    }
    if (c.list) {
      const doc = JSON.parse(body);
      assert.equal(doc.object, "list", c.p);
      assert.equal(doc.total, MAX_ID, c.p);
      assert.ok(Array.isArray(doc.data) && doc.data.length > 0, c.p);
    }
    assert.equal(inserts.length, 1, c.p);
    assert.equal(inserts[0].args[1], c.lure, c.p);
    assert.ok(inserts[0].args[4] > 0, c.p + " identities");
    assert.equal(inserts[0].args[6], 1, c.p + " dump");
  }
  const head = await call("/backup.sql", ENV, { method: "HEAD" });
  assert.equal(head.status, 200);
});

test("alias slices are deterministic per filename, POST is 404, and the 85k shield returns 429", async () => {
  const sqlA = await (await call("/backup.sql")).text();
  const sqlA2 = await (await call("/backup.sql")).text();
  const sqlB = await (await call("/users.sql")).text();
  assert.equal(sqlA, sqlA2);
  const ids = (body) => [...body.matchAll(/VALUES \((\d+),/g)].map((m) => Number(m[1]));
  const a = ids(sqlA);
  const b = ids(sqlB);
  assert.ok(a.length > 0 && b.length > 0);
  assert.notEqual(a[0], b[0]);
  const users = await (await call("/api/users")).json();
  const clients = await (await call("/api/clients")).json();
  assert.notEqual(users.data[0].id, clients.data[0].id);
  assert.deepEqual(users, await (await call("/api/users")).json());
  const rows = await (await call("/users.json")).json();
  const other = await (await call("/clients.json")).json();
  assert.notEqual(rows[0].id, other[0].id);
  for (const p of ["/backup.sql", "/users.csv", "/export.jsonl", "/users.json", "/api/users", "/v1/users"]) {
    assert.equal((await call(p, ENV, { method: "POST" })).status, 404, "POST " + p);
  }
  const day = new Date().toISOString().slice(0, 10);
  const full = mockDb({ ["day:" + day + ":hits"]: 85000 });
  const env = { ...ENV, DB: full };
  for (const p of ["/dump.sql", "/accounts.csv", "/data.jsonl", "/backup.json", "/api/customers"]) {
    const wall = await call(p, env);
    assert.equal(wall.status, 429, p);
    assert.ok(Number(wall.headers.get("retry-after")) > 0, p);
  }
  assert.equal(full.writes.length, 0);
});

test("Nginx-style open directories list live files and log backups_index without a dump", async () => {
  const wk = rotationKeys(new Date()).week;
  const weekly = ["quenhold_kyc_" + wk + ".sql", "custody_export_" + wk + ".csv", "vault_balances_" + wk + ".jsonl"];
  const extras = ["backup.sql", "database.sql", "users.csv", "clients.json", "export.jsonl"];
  const dirs = ["/backups", "/backup", "/dumps", "/exports", "/sql"];
  for (const dir of dirs) {
    const bare = await (await call(dir)).text();
    const slashed = await (await call(dir + "/")).text();
    assert.equal(bare, slashed, dir);
    assert.ok(bare.includes("<title>Index of " + dir + "/</title>"), dir);
    assert.ok(bare.includes("<h1>Index of " + dir + "/</h1>"), dir);
    assert.ok(bare.includes('<a href="/">../</a>'), dir);
    const names = dir === "/sql" ? [...weekly, ...extras].filter((n) => n.endsWith(".sql")) : weekly.concat(extras);
    for (const name of names) assert.ok(bare.includes('href="' + dir + "/" + name + '"'), dir + " " + name);
    if (dir === "/sql") {
      assert.ok(!bare.includes("users.csv") && !bare.includes("clients.json") && !bare.includes("export.jsonl"));
    }
    const hrefs = [...bare.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(hrefs.length >= 2, dir);
    for (const href of hrefs) {
      const path = new URL(href, "https://quenhold.test" + dir + "/").pathname;
      assert.equal((await call(path)).status, 200, dir + " -> " + href);
    }
    const { inserts } = await hitAndRecord(dir + "/");
    assert.equal(inserts.length, 1, dir);
    assert.equal(inserts[0].args[1], "backups_index", dir);
    assert.equal(inserts[0].args[4], 0, dir);
    assert.equal(inserts[0].args[6], 0, dir);
  }
});

test("analytics classifies the new alias paths and lures as data_api, backup, or api", async () => {
  const backupPaths = [...SQL_ALIASES, ...CSV_ALIASES, ...JSONL_ALIASES, ...JSON_ALIASES, "/backups", "/backup", "/dumps", "/exports", "/sql"];
  const apiPaths = API_ALIASES;
  for (const p of backupPaths) {
    assert.equal(classifyHit({ path: p, lure: "probe", ua: "Chrome" }), "data_api", p);
    assert.equal(pathCategory(p), "backup", p);
  }
  for (const p of apiPaths) {
    assert.equal(classifyHit({ path: p, lure: "probe", ua: "Chrome" }), "data_api", p);
    assert.equal(pathCategory(p), "api", p);
  }
  assert.equal(pathCategory("", "sql_dump"), "backup");
  assert.equal(pathCategory("", "csv_export"), "backup");
  assert.equal(pathCategory("", "jsonl_export"), "backup");
  assert.equal(pathCategory("", "api_export"), "api");
  assert.equal(classifyHit({ path: "", lure: "csv_export", ua: "Chrome" }), "data_api");
  assert.equal(classifyHit({ path: "", lure: "jsonl_export", ua: "Chrome" }), "data_api");
  assert.equal(classifyHit({ path: "", lure: "api_export", ua: "Chrome" }), "data_api");
  assert.equal(classifyHit({ path: "/config.json", lure: "probe", ua: "Chrome" }), "secrets_vuln");
  assert.equal(pathCategory("/openapi.json"), "api");
  assert.equal(pathCategory("/.env"), "config");
  const row = (lure, path) => ({ ts: new Date().toISOString(), lure, country: "FR", ua: "curl", identities: 32, bytes: 1000, dump: 1, asn_org: "Example Net", path });
  const fr = await statsOf([row("csv_export", "/users.csv"), row("jsonl_export", "/users.jsonl"), row("api_export", "/api/users")]);
  const en = await statsOf([row("csv_export", "/users.csv"), row("jsonl_export", "/users.jsonl"), row("api_export", "/api/users")], {}, "en");
  const labels = (j) => j.activity.map((a) => a.lureLabel);
  assert.deepEqual(labels(fr), ["CSV classique", "JSONL classique", "Liste API"]);
  assert.deepEqual(labels(en), ["Classic CSV", "Classic JSONL", "API list"]);
});
