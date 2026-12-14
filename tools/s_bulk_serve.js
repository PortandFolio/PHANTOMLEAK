// ---- v7: bulk routes, tarpit/drip streaming, canary lookup ----
function tarpitOn(env) {
  return !!env && env.ENVIRONMENT === "production" && env.TARPIT !== "off";
}
function bkSleep(ms) {
  return new Promise(function (res) { setTimeout(res, ms); });
}
function bkJit(seed, i) {
  return 0.6 + bkMix((seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0) % 800 / 1000;
}
function hasWindowParams(url) {
  return url.searchParams.has("limit") || url.searchParams.has("page");
}
var ALIAS_TXT_ROOT = /* @__PURE__ */ new Set(["/combo.txt", "/combolist.txt", "/combos.txt", "/combo_list.txt", "/fullz.txt", "/wallet.txt", "/wallets.txt", "/wallet_backup.txt", "/seeds.txt", "/mnemonics.txt", "/keys.txt", "/cards.txt", "/cc.txt", "/ccs.txt", "/cvv.txt", "/cards_dump.txt"]);
var ALIAS_TXT_DIR = /^\/(?:backups?|dumps|exports)\/[A-Za-z0-9._\/-]{1,120}\.(?:txt|lst)$/i;
function premiumKind(p) {
  if (/fullz|full[_-]?info|kyc[_-]?sheet/.test(p)) return "fullz";
  if (/card|cvv|credit|\bccs?\b/.test(p)) return "cards";
  if (/wallet|seed|mnemonic|keystore|keys/.test(p)) return "wallet";
  return "combo";
}
function aliasKind(path) {
  const p = path.toLowerCase();
  if (ALIAS_SQL_ROOT.has(p) || ALIAS_SQL_DIR.test(p)) return "sql";
  if (ALIAS_CSV_ROOT.has(p) || ALIAS_CSV_DIR.test(p)) return "csv";
  if (ALIAS_JSONL_ROOT.has(p) || ALIAS_JSONL_DIR.test(p)) return "jsonl";
  if (ALIAS_JSON_ROOT.has(p) || ALIAS_JSON_DIR.test(p)) return "json";
  if (ALIAS_TXT_ROOT.has(p) || ALIAS_TXT_DIR.test(p)) return premiumKind(p);
  if (ALIAS_API.has(p)) return "api";
  return null;
}
var ALIAS_TO_BULK = { sql: "sql", csv: "csv", jsonl: "ujsonl", json: "json", combo: "combo", fullz: "fullz", cards: "cards", wallet: "wallet" };
function serveAlias(kind, path, url, week, now, request, env) {
  const bk = ALIAS_TO_BULK[kind];
  const premium = kind === "combo" || kind === "fullz" || kind === "cards" || kind === "wallet";
  if (!bk || (hasWindowParams(url) && !premium)) return serveAliasLegacy(kind, path, url, week, now);
  return serveBulk(bk, path, url, week, now, request, env, aliasFileName(path));
}
function standardBulk(path) {
  if (SQL_DUMP_PATH.test(path)) return "sql";
  if (CSV_DUMP_PATH.test(path)) return "wcsv";
  if (JSONL_DUMP_PATH.test(path)) return "jsonl";
  return null;
}
function standardName(kind, week) {
  return kind === "sql" ? dumpName("sql", week) : kind === "wcsv" ? dumpName("custody", week) : dumpName("jsonl", week);
}
function bulkStream(spec, hit, delayBase, jseed, wallMax) {
  const enc = new TextEncoder();
  let row = 0, cancelled = false, finished = false, waited = 0, started = 0, n = 0, settle;
  hit.settled = new Promise(function (res) { settle = res; });
  const finish = function () {
    if (finished) return;
    finished = true;
    hit.identities = row;
    const seen = [];
    const stride = Math.max(1, Math.ceil(row / 200));
    for (let i = 0; i < row && seen.length < 200; i += stride) seen.push(spec.idBase + i);
    hit.seenIds = seen;
    hit.wasted = Math.min(wallMax / 1e3, Math.max(Math.round(waited / 1e3), started ? Math.round((Date.now() - started) / 1e3) : 0));
    settle();
  };
  return new ReadableStream({
    async pull(controller) {
      if (cancelled) return;
      if (row >= spec.rows) {
        finish();
        controller.close();
        return;
      }
      if (n === 0) started = Date.now();
      else if (delayBase > 0) {
        const d = Math.round(delayBase * bkJit(jseed, n));
        await bkSleep(d);
        waited += d;
      }
      n++;
      const take = Math.min(spec.chunk, spec.rows - row);
      const bytes = enc.encode(bulkChunk(spec, row, take));
      row += take;
      hit.bytes += bytes.length;
      hit.identities = row;
      controller.enqueue(bytes);
    },
    cancel() {
      cancelled = true;
      finish();
    }
  });
}
function serveBulk(kind, path, url, week, now, request, env, fileName, lureOverride) {
  const meta = BK_KINDS[kind];
  const lure = lureOverride || meta.lure;
  const method = request.method.toUpperCase();
  if (method === "HEAD") return tracked("", 200, meta.ctype, quietHit(lure), attachment(fileName));
  const rnd = new Uint32Array(2);
  crypto.getRandomValues(rnd);
  const pm = /_part-(\d{3})-of-(\d{3})/.exec(fileName);
  const rows = bulkRowCount(kind, fileName.replace(/_part-\d{3}-of-\d{3}/, ""), week, 0);
  const on = tarpitOn(env);
  const sd = Number(keySeed("drip:" + rnd[0] + ":" + rnd[1]) & 0xffffffn);
  const dripMs = on ? Math.min(24e4, (meta.premium ? 12e4 : 6e4) + sd % (meta.premium ? 12e4 : 1e5)) : 0;
  const delayBase = on ? 1500 + sd % 1000 : 0;
  const nChunks = on ? Math.ceil(dripMs / delayBase) + 1 : 0;
  const chunk = on ? Math.max(20, Math.ceil(rows / nChunks)) : 250;
  const spec = bulkSpec({
    kind, week, now, rows, chunk, k: bkKeys(env && env.DASHBOARD_KEY),
    batchHi: rnd[0], batchLo4: rnd[1] & 15,
    part: pm ? Math.min(Number(pm[1]), 999) : 1, parts: pm ? Math.min(Number(pm[2]), 999) : 1
  });
  const hit = { lure, dump: true, identities: 0, seenIds: [], bytes: 0, wasted: 0, premium: meta.premium, batch: { id: spec.batchId, kind, week, rows } };
  const base = respond(null, 200, meta.ctype);
  const headers = new Headers(base.headers);
  headers.set("cache-control", "private, no-store, no-transform");
  headers.set("content-disposition", attachment(fileName)["content-disposition"]);
  return { response: new Response(bulkStream(spec, hit, delayBase, Number(sd), 24e4), { status: 200, headers }), hit };
}
var BK_DRIP_SMALL = /* @__PURE__ */ new Set(["env_file", "config_json", "debug_config", "git_config", "git_head", "users_list", "wallets_list", "graphql", "export_csv", "api_export"]);
var BK_DRIP_LONG = /* @__PURE__ */ new Set(["env_file", "config_json", "debug_config", "git_config", "git_head"]);
async function dripOutcome(outcome, env) {
  const hit = outcome.hit;
  const resp = outcome.response;
  if (!hit || !tarpitOn(env) || hit.settled || !BK_DRIP_SMALL.has(hit.lure) || resp.status !== 200 || !resp.body) return outcome;
  const bytes = new TextEncoder().encode(await resp.text());
  const totalMs = BK_DRIP_LONG.has(hit.lure) ? 18e3 + Math.floor(Math.random() * 14e3) : 8e3 + Math.floor(Math.random() * 12e3);
  const steps = Math.max(4, Math.floor(totalMs / 1e3));
  const size = Math.max(24, Math.ceil(bytes.length / steps));
  let off = 0, n = 0, waited = 0, settle, done = false;
  hit.settled = new Promise(function (res) { settle = res; });
  const finish = function () {
    if (done) return;
    done = true;
    hit.wasted = Math.round(waited / 1e3);
    settle();
  };
  const stream = new ReadableStream({
    async pull(controller) {
      if (off >= bytes.length) {
        finish();
        controller.close();
        return;
      }
      if (n++ > 0) {
        const d = 700 + Math.floor(Math.random() * 600);
        await bkSleep(d);
        waited += d;
      }
      controller.enqueue(bytes.slice(off, off + size));
      off += size;
    },
    cancel() {
      finish();
    }
  });
  const headers = new Headers(resp.headers);
  headers.set("cache-control", "private, no-store, no-transform");
  return { response: new Response(stream, { status: resp.status, headers }), hit };
}
var SQL_V7_COUNTERS = "INSERT INTO counters (key, n) VALUES ('wasted_s', ?1), ('premium', ?2), ('batches', ?3) ON CONFLICT(key) DO UPDATE SET n = n + excluded.n";
var SQL_V7_BATCH = "INSERT OR IGNORE INTO canary_batches (id, ts, week, kind, asn, path, rows) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)";
var SQL_V7_PRUNE = "DELETE FROM canary_batches WHERE rowid <= (SELECT MAX(rowid) FROM canary_batches) - 200000";
var SQL_V7_READ = "SELECT key, n FROM counters WHERE key IN ('wasted_s', 'premium', 'batches')";
async function recordV7(db, hit, request) {
  const wasted = Math.max(0, Math.floor(hit.wasted || 0));
  const prem = hit.premium && hit.identities > 0 ? 1 : 0;
  const batch = hit.batch && hit.identities > 0 ? 1 : 0;
  if (!wasted && !prem && !batch) return;
  await db.prepare(SQL_V7_COUNTERS).bind(wasted, prem, batch).run();
  if (batch) {
    await db.prepare(SQL_V7_BATCH).bind(hit.batch.id, new Date().toISOString(), hit.batch.week, hit.batch.kind, operatorOf(request), pathOf(request), hit.identities).run();
    if (Math.random() < 1 / 400) await db.prepare(SQL_V7_PRUNE).bind().run();
  }
}
function wasteLabel(sec, lang) {
  sec = Math.max(0, Math.floor(sec));
  const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60);
  const dd = lang === "en" ? "d" : "j";
  if (d > 0) return d + " " + dd + " " + h + " h";
  if (h > 0) return h + " h " + String(m).padStart(2, "0") + " min";
  if (m > 0) return m + " min " + String(sec % 60).padStart(2, "0") + " s";
  return sec + " s";
}
async function readV7(db) {
  const out = { wasted_s: 0, premium: 0, batches: 0 };
  try {
    const res = await db.prepare(SQL_V7_READ).bind().all();
    for (const r of res.results || []) if (r.key in out) out[r.key] = Math.max(0, Number(r.n) || 0);
  } catch {
  }
  return out;
}
async function loadStats(db, env, limit, lang) {
  const raw = await readStats(db, env.ENVIRONMENT);
  const stats = presentStats(raw, limit, lang);
  const base = await readAnalytics(db, env.ENVIRONMENT);
  const extra = labelAnalytics(base, raw, lang);
  if (!extra.top_operators.length) extra.top_operators = stats.top_operators;
  const v7 = await readV7(db);
  return {
    ...stats, ...extra,
    wastedSeconds: v7.wasted_s, wastedLabel: wasteLabel(v7.wasted_s, lang),
    premiumDownloads: v7.premium, premiumLabel: formatNum(v7.premium, lang),
    canaryBatches: v7.batches, batchesLabel: formatNum(v7.batches, lang)
  };
}
function bkCandidates(q) {
  const out = [];
  const seen = new Set();
  const add = function (kind, tok) {
    const key = kind + tok;
    if (seen.has(key) || out.length >= 24) return;
    seen.add(key);
    out.push([kind, tok]);
  };
  for (const m of q.matchAll(/[0-9a-f]{16,}/g)) {
    for (let i = 0; i + 16 <= m[0].length && i < 8; i++) add("hex", m[0].slice(i, i + 16));
  }
  for (const m of q.matchAll(/[0-9a-z]{14,}/g)) {
    for (let i = 0; i + 14 <= m[0].length && i < 6; i++) add("b36", m[0].slice(i, i + 14));
  }
  return out;
}
async function canaryLookup(db, env, url) {
  const keys = bkKeys(env.DASHBOARD_KEY);
  const direct = (url.searchParams.get("batch") || "").toLowerCase();
  const find = async function (id) {
    const row = await db.prepare("SELECT id, ts, week, kind, asn, path, rows FROM canary_batches WHERE id = ?1").bind(id).first();
    return row || null;
  };
  if (/^[0-9a-f]{9}$/.test(direct)) {
    const row = await find(direct);
    return json({ found: !!row, batch: row });
  }
  const q = (url.searchParams.get("q") || "").slice(0, 600).toLowerCase();
  for (const [kind, tok] of bkCandidates(q)) {
    const d = kind === "hex" ? bkFromTokHex(keys, tok) : bkFromTok36(keys, tok);
    if (!d) continue;
    const row = await find(bkBatchId(d.batchHi, d.batchLo4));
    if (row && d.idx < row.rows) return json({ found: true, batch: row, rowIndex: d.idx, via: kind === "hex" ? "wallet/api token" : "reference token" });
  }
  return json({ found: false });
}
