// ---- v5 observatory analytics: computed from the existing activity window + daily counters, zero extra per-hit writes ----
var ANALYTICS_LIMIT = 2000;
var ANALYTICS_TTL = 18e4;
var SQL_SELECT_WINDOW = "SELECT ts, lure, country, ua, identities, bytes, dump, asn_org, path FROM activity ORDER BY id DESC LIMIT " + ANALYTICS_LIMIT;
var SQL_SELECT_DAYS = "SELECT key, n FROM counters WHERE key LIKE 'day:%' ORDER BY key DESC LIMIT 420";
var BOT_PROFILES = [
  { key: "phishing_tg", fr: "Scanners phishing & Telegram", en: "Phishing & Telegram scanners" },
  { key: "secrets_vuln", fr: "Scanners de secrets & failles web", en: "Secrets & web-vulnerability scanners" },
  { key: "data_api", fr: "Aspirateurs de bases & API", en: "Database & API harvesters" },
  { key: "crawlers", fr: "Crawlers IA & indexeurs", en: "AI crawlers & indexers" },
  { key: "clients", fr: "Scripts & clients automatis\u00E9s", en: "Scripts & automated clients" },
  { key: "other", fr: "Autres sondes", en: "Other probes" }
];
var PATH_CATEGORIES = {
  recon: { fr: "Recon", en: "Recon" },
  config: { fr: "Config", en: "Config" },
  phishing: { fr: "Phishing/TG", en: "Phishing/TG" },
  backup: { fr: "Sauvegarde", en: "Backup" },
  api: { fr: "API", en: "API" }
};
var SCANNER_UA = /censys|shodan|leakix|palo alto|binaryedge|onyphe|netcraft|nuclei|sqlmap|nikto|masscan|nmap|zgrab|wpscan|dirsearch|dirbuster|gobuster|ffuf|feroxbuster|burp|acunetix|nessus|openvas|qualys/i;
var CRAWLER_UA = /urlscan|gptbot|openai bot|claudebot|bytespider|googlebot|bingbot|yandexbot|baiduspider|petalbot|duckduckbot|applebot|meta crawler|twitterbot|semrushbot|ahrefsbot|mj12bot|dotbot|dataforseobot/i;
var CLIENT_UA = /python|httpx|aiohttp|go-http-client|curl|wget|libwww|okhttp|scrapy|node http client|java|apache-httpclient|headlesschrome|playwright|puppeteer|phantomjs/i;
var PHISH_PATH = /(?:^|\/)(?:tg|telegram|bot|sendmail|send|sendto|mail|mailer|notify|webhook|process|ajax|post|submit|gate)\.(?:php|js)$|^(?:\/(?:js|static|assets|assets\/js|public|scripts|telegram|tg))?\/(?:action|handler|api|app|main|script|settings|token|config|result|results|index)\.(?:php|js)$/i;
var DATA_PATH = /^\/(?:backups?|dumps?|exports?|sql|api|graphql|openapi\.json|swagger\.json|export|v[12])(?:\/|$|\.)|^(?:\/(?:users|clients|customers|dump|backup|data)\.json)$|\.(?:sql|csv|jsonl|bak|zip|gz|tar|7z|rar)$/i;
var SECRET_PATH = /^\/(?:\.env|\.git|\.aws|\.ssh|\.htaccess|\.htpasswd|\.ds_store|\.vscode|\.docker|config\.(?:json|ya?ml|php|ini|bak)|debug|wp-(?:login|admin|config|content|includes)|xmlrpc|phpmyadmin|pma|admin|login|actuator|server-status|server-info|cgi-bin|vendor|docker-compose|id_rsa|web\.config)/i;
var DATA_LURES = /* @__PURE__ */ new Set(["users_list", "users_detail", "wallets_list", "wallets_detail", "export_csv", "sql_dump", "csv_dump", "jsonl_dump", "csv_export", "jsonl_export", "api_export", "openapi_spec", "backups_index", "graphql"]);
var SECRET_LURES = /* @__PURE__ */ new Set(["env_file", "config_json", "debug_config", "git_config", "git_head", "wp_login", "phpmyadmin", "admin", "login"]);
var BACKUP_LURES = /* @__PURE__ */ new Set(["sql_dump", "csv_dump", "jsonl_dump", "csv_export", "jsonl_export", "backups_index", "export_csv"]);
var API_LURES = /* @__PURE__ */ new Set(["users_list", "users_detail", "wallets_list", "wallets_detail", "openapi_spec", "graphql", "api_export"]);
var CONFIG_LURES = /* @__PURE__ */ new Set(["env_file", "config_json", "debug_config", "git_config", "git_head"]);
function classifyHit(hit) {
  const path = String(hit.path || "").split(/[?#]/)[0];
  const lure = String(hit.lure || "");
  const ua = String(hit.ua || "");
  if (SCANNER_UA.test(ua)) return "secrets_vuln";
  if (PHISH_PATH.test(path)) return "phishing_tg";
  if (CRAWLER_UA.test(ua)) return "crawlers";
  if (Number(hit.dump) === 1 || hit.dump === true || DATA_PATH.test(path) || DATA_LURES.has(lure)) return "data_api";
  if (SECRET_PATH.test(path) || SECRET_LURES.has(lure)) return "secrets_vuln";
  if (CLIENT_UA.test(ua)) return "clients";
  return "other";
}
function pathCategory(path, lure) {
  const p = String(path || "").split(/[?#]/)[0];
  if (PHISH_PATH.test(p)) return "phishing";
  if (/^\/(?:backups?|dumps?|exports?|sql)(?:\/|$)/i.test(p) || /\.(?:sql|csv|jsonl)$/i.test(p) || /^\/(?:users|clients|customers|export|dump|backup|data)\.json$/i.test(p)) return "backup";
  if (/^\/(?:api|graphql|openapi\.json|swagger\.json|v[12])(?:\/|$)/i.test(p)) return "api";
  if (SECRET_PATH.test(p) && !/^\/(?:wp-|phpmyadmin|pma|admin|login|xmlrpc|cgi-bin|actuator|server-)/i.test(p)) return "config";
  if (!p) {
    if (BACKUP_LURES.has(lure)) return "backup";
    if (API_LURES.has(lure)) return "api";
    if (CONFIG_LURES.has(lure)) return "config";
  }
  return "recon";
}
function isoWeekOfDay(day) {
  const d = /* @__PURE__ */ new Date(day + "T12:00:00Z");
  return Number.isNaN(d.getTime()) ? null : rotationKeys(d).week;
}
function nextMondayUtc(now) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dow = d.getUTCDay() || 7;
  return new Date(d.getTime() + (8 - dow) * 864e5);
}
var cleanMemo = /* @__PURE__ */ new Map();
function cleanCached(value, max) {
  if (typeof value !== "string") return null;
  const k = max + "|" + value;
  let v = cleanMemo.get(k);
  if (v === void 0) {
    v = storedText(value, max);
    if (cleanMemo.size > 5e3) cleanMemo.clear();
    cleanMemo.set(k, v);
  }
  return v;
}
function buildAnalyticsBase(rows, dayRows, now) {
  const hourStart = Math.floor(now.getTime() / 36e5) * 36e5;
  const hours = [];
  const hourIdx = /* @__PURE__ */ new Map();
  for (let i = 23; i >= 0; i--) {
    const t = new Date(hourStart - i * 36e5).toISOString();
    const b = { t, requests: 0, dumps: 0, identities: 0 };
    hours.push(b);
    hourIdx.set(t.slice(0, 13), b);
  }
  const memo = /* @__PURE__ */ new Map();
  const pathCounts = /* @__PURE__ */ new Map();
  const profileCounts = /* @__PURE__ */ new Map();
  const operatorCounts = /* @__PURE__ */ new Map();
  const countrySet = /* @__PURE__ */ new Set();
  const winDays = /* @__PURE__ */ new Map();
  let pathTotal = 0;
  let oldest = null;
  for (const row of rows) {
    const ts = typeof row.ts === "string" ? row.ts : "";
    const dump = Number(row.dump) === 1 ? 1 : 0;
    const ids = Number(row.identities) || 0;
    const b = hourIdx.get(ts.slice(0, 13));
    if (b) { b.requests++; b.dumps += dump; b.identities += ids; }
    const dk = ts.slice(0, 10);
    if (dk.length === 10) {
      const w = winDays.get(dk) || { requests: 0, dumps: 0, identities: 0 };
      w.requests++; w.dumps += dump; w.identities += ids;
      winDays.set(dk, w);
    }
    if (ts && (oldest === null || ts < oldest)) oldest = ts;
    const path = cleanCached(row.path, 64);
    const lure = String(row.lure || "");
    const ua = String(row.ua || "");
    const mk = path + "|" + lure + "|" + ua + "|" + dump;
    let cls = memo.get(mk);
    if (!cls) {
      cls = { profile: classifyHit({ path, lure, ua, dump }), category: pathCategory(path, lure) };
      memo.set(mk, cls);
    }
    profileCounts.set(cls.profile, (profileCounts.get(cls.profile) || 0) + 1);
    if (path) {
      const pc = pathCounts.get(path) || { path, count: 0, category: cls.category };
      pc.count++;
      pathCounts.set(path, pc);
      pathTotal++;
    }
    const op = cleanCached(row.asn_org, 48);
    if (op) operatorCounts.set(op, (operatorCounts.get(op) || 0) + 1);
    if (row.country && row.country !== "LOCAL") countrySet.add(String(row.country));
  }
  const counterDays = /* @__PURE__ */ new Map();
  for (const r of dayRows) {
    const m = /^day:(\d{4}-\d{2}-\d{2}):(hits|identities|dumps)$/.exec(String(r.key));
    if (!m) continue;
    const e = counterDays.get(m[1]) || {};
    e[m[2]] = Number(r.n) || 0;
    counterDays.set(m[1], e);
  }
  const daily = [];
  const todayMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  for (let i = 13; i >= 0; i--) {
    const day = new Date(todayMs - i * 864e5).toISOString().slice(0, 10);
    const c = counterDays.get(day);
    const w = winDays.get(day);
    if (c && c.hits !== void 0) daily.push({ t: day, requests: c.hits, dumps: c.dumps || 0, identities: c.identities || 0 });
    else daily.push({ t: day, requests: w ? w.requests : 0, dumps: w ? w.dumps : 0, identities: w ? w.identities : 0 });
  }
  const weeks = /* @__PURE__ */ new Map();
  const bump = (day, v) => {
    const wk = isoWeekOfDay(day);
    if (!wk) return;
    const e = weeks.get(wk) || { week: wk, requests: 0, dumps: 0, identities: 0 };
    e.requests += v.requests; e.dumps += v.dumps; e.identities += v.identities;
    weeks.set(wk, e);
  };
  for (const [day, c] of counterDays) bump(day, { requests: c.hits || 0, dumps: c.dumps || 0, identities: c.identities || 0 });
  const seenWeeks = new Set([...weeks.keys()]);
  for (const [day, w] of winDays) if (!counterDays.has(day) && !seenWeeks.has(isoWeekOfDay(day))) bump(day, w);
  const current = rotationKeys(now).week;
  if (!weeks.has(current)) weeks.set(current, { week: current, requests: 0, dumps: 0, identities: 0 });
  const ledger = [...weeks.values()].sort((a, b) => a.week < b.week ? 1 : a.week > b.week ? -1 : 0).slice(0, 12).map((w) => ({ ...w, active: w.week === current }));
  return {
    at: now.getTime(),
    sampleSize: rows.length,
    windowLimit: ANALYTICS_LIMIT,
    windowStart: oldest,
    truncated: rows.length >= ANALYTICS_LIMIT,
    hours,
    daily,
    ledger,
    pathTotal,
    paths: [...pathCounts.values()].sort((a, b) => b.count - a.count || (a.path < b.path ? -1 : 1)).slice(0, 12),
    profileCounts,
    operators: [...operatorCounts.entries()].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).slice(0, 8),
    operatorCount: operatorCounts.size,
    countryCount: countrySet.size
  };
}
var analyticsCache = null;
async function readAnalytics(db, environment) {
  const now = /* @__PURE__ */ new Date();
  if (!db) return buildAnalyticsBase([], [], now);
  if (environment === "production" && analyticsCache && now.getTime() - analyticsCache.at < ANALYTICS_TTL) return analyticsCache.base;
  try {
    const win = await db.prepare(SQL_SELECT_WINDOW).bind().all();
    const days = await db.prepare(SQL_SELECT_DAYS).bind().all();
    const base = buildAnalyticsBase(win.results ?? [], days.results ?? [], now);
    if (environment === "production") analyticsCache = { at: now.getTime(), base };
    return base;
  } catch {
    return buildAnalyticsBase([], [], now);
  }
}
var fmtMemo = /* @__PURE__ */ new Map();
function fmtCache(key, make) {
  let f = fmtMemo.get(key);
  if (!f) { f = make(); fmtMemo.set(key, f); }
  return f;
}
function pct1(part, whole) {
  return whole > 0 ? Math.round(part / whole * 1e3) / 10 : 0;
}
function labelAnalytics(base, raw, lang) {
  const copy = OBS[lang];
  const num = (n) => formatNum(n, lang);
  const hourly = base.hours.map((h) => {
    const hh = h.t.slice(11, 13);
    return { t: h.t, label: lang === "en" ? hh + ":00 UTC" : hh + " h UTC", tick: lang === "en" ? hh + ":00" : hh + " h", requests: h.requests, dumps: h.dumps, identities: h.identities };
  });
  const dayFmt = fmtCache("day" + lang, () => new Intl.DateTimeFormat(localeOf(lang), { day: "numeric", month: "short", timeZone: "UTC" }));
  const daily = base.daily.map((d) => {
    const lbl = dayFmt.format(/* @__PURE__ */ new Date(d.t + "T12:00:00Z"));
    return { t: d.t, label: lbl, tick: lbl, requests: d.requests, dumps: d.dumps, identities: d.identities };
  });
  const top_paths = base.paths.map((p) => ({
    path: p.path,
    count: p.count,
    share: pct1(p.count, base.pathTotal),
    category: p.category,
    categoryLabel: PATH_CATEGORIES[p.category][lang],
    countLabel: num(p.count),
    shareLabel: percentLabel(pct1(p.count, base.pathTotal), lang)
  }));
  const profileTotal = [...base.profileCounts.values()].reduce((a, b) => a + b, 0);
  const bot_profiles = BOT_PROFILES.map((b) => {
    const count = base.profileCounts.get(b.key) || 0;
    const share = pct1(count, profileTotal);
    return { key: b.key, labelFr: b.fr, labelEn: b.en, label: b[lang], count, share, countLabel: num(count), shareLabel: percentLabel(share, lang) };
  }).sort((a, b) => b.count - a.count || BOT_PROFILES.findIndex((x) => x.key === a.key) - BOT_PROFILES.findIndex((x) => x.key === b.key));
  const weekly_ledger = base.ledger.map((w) => ({
    week: w.week,
    requests: w.requests,
    dumps: w.dumps,
    identities: w.identities,
    active: w.active,
    requestsLabel: num(w.requests),
    dumpsLabel: num(w.dumps),
    identitiesLabel: num(w.identities),
    statusLabel: w.active ? copy.statusActive : copy.statusArchived
  }));
  const total24 = hourly.reduce((a, h) => a + h.requests, 0);
  let peak = null;
  for (const h of hourly) if (h.requests > 0 && (!peak || h.requests > peak.requests)) peak = h;
  const conversionRate = raw.requests > 0 ? Math.round(raw.dumps / raw.requests * 1e4) / 100 : 0;
  const now = /* @__PURE__ */ new Date();
  const nextMonday = nextMondayUtc(now);
  const nextWeek = rotationKeys(nextMonday).week;
  const avg = Math.round(total24 / 24 * 10) / 10;
  const performance = {
    conversionRate,
    conversionLabel: percentLabel(conversionRate, lang),
    avgPerHour24h: avg,
    avgLabel: fmtCache("avg" + lang, () => new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 })).format(avg),
    peakHour24h: peak ? { hour: peak.t, label: peak.label, requests: peak.requests } : { hour: null, label: null, requests: 0 },
    uniqueOperators: base.operatorCount,
    uniqueCountries: base.countryCount,
    requests24h: total24,
    rotationWeek: rotationKeys(now).week,
    nextWeek,
    nextRolloverUtc: nextMonday.toISOString(),
    nextRolloverLabel: timeLabel(nextMonday.toISOString(), lang)
  };
  return {
    timeseries: { hourly24h: hourly, daily14d: daily, hourlyTruncated: base.truncated && base.windowStart !== null && base.windowStart > hourly[0].t },
    top_paths,
    bot_profiles,
    performance,
    weekly_ledger,
    top_operators: named(base.operators, (name) => name, lang),
    analytics_window: { sampleSize: base.sampleSize, limit: base.windowLimit, since: base.windowStart, sampleSizeLabel: num(base.sampleSize) }
  };
}
async function loadStats(db, env, limit, lang) {
  const raw = await readStats(db, env.ENVIRONMENT);
  const stats = presentStats(raw, limit, lang);
  const base = await readAnalytics(db, env.ENVIRONMENT);
  const extra = labelAnalytics(base, raw, lang);
  if (!extra.top_operators.length) extra.top_operators = stats.top_operators;
  return { ...stats, ...extra };
}
