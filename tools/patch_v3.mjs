import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { PROMPT_FR, PROMPT_EN, FR_STEPS, EN_STEPS } from "./copy.mjs";
import { FR_NARR, EN_NARR, NARR_FN, NARR_CSS } from "./narrative.mjs";
import { STORE_CODE, STORE_CSS } from "./storefront.mjs";
import { DASH_THEME, DASH_ICON_NEW } from "./dash_theme.mjs";
const D = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "") + "/";
const T = D + "tools/";
const BT = String.fromCharCode(96);
const snip = (n) => fs.readFileSync(T + n, "utf8");
let src = fs.readFileSync(D + "base/v2_index.js", "utf8");
const DOLLAR = "$" + "{";

function count(s, sub) { return s.split(sub).length - 1; }
function region(start, end, replacement, inclusive) {
  if (count(src, start) !== 1) throw new Error("start marker not unique: " + start + " x" + count(src, start));
  const a = src.indexOf(start);
  const b = src.indexOf(end, a + start.length);
  if (b < 0) throw new Error("end marker missing: " + end);
  const stop = inclusive ? b + end.length : b;
  src = src.slice(0, a) + replacement + src.slice(stop);
}
function swap(from, to, times = 1) {
  if (count(src, from) !== times) throw new Error("swap marker count " + count(src, from) + " != " + times + ": " + from);
  src = src.split(from).join(to);
}

region("// src/export.ts", "// src/checksum.ts", snip("s_export.js"), false);
region("function syntheticIban(bban) {", '__name(syntheticIban, "syntheticIban");', snip("s_iban.js") + '__name(syntheticIban, "syntheticIban");', true);
region("function rngForId(id) {", '__name(rngForId, "rngForId");', snip("s_prng.js") + '__name(rngForId, "rngForId");', true);
region("var EMAIL = /^", "function breakLongDigits", snip("s_safety_head.js"), false);
region("function enforceSafety(user) {", '__name(enforceSafety, "enforceSafety");', snip("s_safety_fn.js") + '__name(enforceSafety, "enforceSafety");', true);
region("var MAIL_DOMAINS = [", "var KYC = ", snip("s_mail.js"), false);
region("var CREATED_START", "var REGIONS = [", snip("s_created.js"), false);
region("function phoneFor(code, rng) {", '__name(phoneFor, "phoneFor");', snip("s_phone.js") + '__name(phoneFor, "phoneFor");', true);
region("function generateIdentity(id) {", '__name(generateIdentity, "generateIdentity");', snip("s_gen.js") + '__name(generateIdentity, "generateIdentity");', true);

swap('    csv_dump: "CSV de sauvegarde",', '    csv_dump: "CSV de sauvegarde",\n    jsonl_dump: "Export JSONL",');
swap('    csv_dump: "Backup CSV",', '    csv_dump: "Backup CSV",\n    jsonl_dump: "JSONL export",');

function patchCopy(startMarker, endMarker, steps) {
  const a = src.indexOf(startMarker);
  const b = src.indexOf(endMarker, a);
  if (a < 0 || b < 0) throw new Error("copy region missing " + startMarker);
  let seg = src.slice(a, b);
  for (const key of ["lede", "description", "step1", "step2", "step3", "step4"]) {
    const re = new RegExp("\\n  " + key + ': ".*",');
    if (!re.test(seg)) throw new Error("copy key missing " + key);
    seg = seg.replace(re, () => "\n  " + key + ": " + JSON.stringify(steps[key]) + ",");
  }
  const marker = "\n  copyPrompt:";
  if (count(seg, marker) !== 1) throw new Error("copyPrompt marker");
  seg = seg.replace(marker, () => "\n  step5: " + JSON.stringify(steps.step5) + ",\n  rotationBadge: " + JSON.stringify(steps.rotationBadge) + "," + marker);
  src = src.slice(0, a) + seg + src.slice(b);
}
patchCopy("var FR = {", "var EN = {", FR_STEPS);
patchCopy("var EN = {", "var COPY = ", EN_STEPS);

swap("<li>" + DOLLAR + "esc(t.step4)}</li>", "<li>" + DOLLAR + "esc(t.step4)}</li>\n      <li>" + DOLLAR + "esc(t.step5)}</li>");
swap('<p class="lede">' + DOLLAR + "esc(t.lede)}</p>", '<p class="lede">' + DOLLAR + "esc(t.lede)}</p>\n  <p class=\"rot\" id=\"rotation-badge\">" + DOLLAR + "esc(fill(t.rotationBadge, { week: s.rotationWeek }))}</p>");
swap("dd.textContent = String(pair[1]);", 'dd.textContent = pair[1] == null ? "\\u2014" : String(pair[1]);');
swap('[UI.fieldPlace, idn.city + " \\xB7 " + idn.country]', '[UI.fieldPlace, (idn.city ? idn.city + " \\xB7 " : "") + idn.country]');
swap('    renderFeed($("activity"), data.activity);\n    applyQuota(data.quota);', '    renderFeed($("activity"), data.activity);\n    setText("rotation-badge", data.rotationBadge);\n    applyQuota(data.quota);');
swap(".lede { max-width", ".rot { display:inline-block; margin:14px 0 0; padding:6px 10px; border:1px solid var(--line); color:var(--acid); font-family:ui-monospace,monospace; font-size:12px; letter-spacing:.06em; }\n.lede { max-width");
swap("    reservoirLabel: num(MAX_ID),\n    quota: quotaView,", "    reservoirLabel: num(MAX_ID),\n    rotationWeek: rotationKeys(new Date()).week,\n    rotationMonth: rotationKeys(new Date()).month,\n    rotationBadge: fill(copy.rotationBadge, { week: rotationKeys(new Date()).week }),\n    quota: quotaView,");

region("var PROMPT_FR = " + BT, "// src/pages.ts", "var PROMPT_FR = " + JSON.stringify(PROMPT_FR) + ";\nvar PROMPT_EN = " + JSON.stringify(PROMPT_EN) + ";\n\n", false);
region("var ENV_FILE = " + BT, "function robotsTxt(origin) {", snip("s_lures.js"), false);
region("var SITEMAP_PATHS = [", '__name(sitemapXml, "sitemapXml");', snip("s_sitemap.js") + '__name(sitemapXml, "sitemapXml");', true);
region("function backupsIndex() {", '__name(backupsIndex, "backupsIndex");', snip("s_backups.js") + '__name(backupsIndex, "backupsIndex");', true);
region("function tracked(body, status, contentType, hit) {", '__name(tracked, "tracked");', snip("s_handle.js") + '__name(tracked, "tracked");', true);
region("function idWindow(url, fallback, maxLimit) {", '__name(loadUsers, "loadUsers");', snip("s_idwindow.js"), true);
region("function inspect(url, path) {", '__name(detail, "detail");', snip("s_inspect.js"), true);
region("async function handle(request, env) {", '__name(handle, "handle");', snip("s_handle_fn.js") + '__name(handle, "handle");', true);
swap("export {\n  index_default as default\n};", "export {\n  index_default as default,\n  generateIdentity,\n  rotationKeys,\n  ibanMod97,\n  bech32Ok,\n  base58CheckOk,\n  MAIL_DOMAINS,\n  MAX_ID\n};");
swap("//# sourceMappingURL=index.js.map\n", "");

// ---- narrative sections (why / intentional decoys) ----
function addNarr(startMarker, endMarker, narr) {
  const a = src.indexOf(startMarker);
  const b = src.indexOf(endMarker, a);
  let seg = src.slice(a, b);
  const marker = "\n  copyPrompt:";
  if (seg.split(marker).length !== 2) throw new Error("copyPrompt marker for narrative");
  const extra = Object.entries(narr).map(([k, v]) => "  " + k + ": " + JSON.stringify(v) + ",").join("\n");
  seg = seg.replace(marker, () => "\n" + extra + marker);
  src = src.slice(0, a) + seg + src.slice(b);
}
addNarr("var FR = {", "var EN = {", FR_NARR);
addNarr("var EN = {", "var COPY = ", EN_NARR);
swap("function dashboardPage(opts) {", NARR_FN + "function dashboardPage(opts) {");
swap('  <section class="movement" id="mouvement">', '  ' + DOLLAR + 'narrativeSection(t)}\n  <section class="movement" id="mouvement">');
swap(".movement { border-left", NARR_CSS + ".movement { border-left");


// ---- v4 storefront + SEO + API/dork magnets ----
region("var LURE_CSS = " + BT, "var DASH_CSS = " + BT, "var LURE_CSS = " + JSON.stringify(STORE_CSS) + ";\n", false);
region("function robotsTxt(origin) {", '__name(robotsTxt, "robotsTxt");', "", true);
region("function lureShell(title, main, robots) {", '__name(notFoundPage, "notFoundPage");', STORE_CODE, true);
swap('    if (path === "/") return quiet(respond(lurePage(), 200, "text/html; charset=utf-8", "index"));',
  '    const storePage = storefrontPage(path, originOf(url), rot);\n    if (storePage) return quiet(respond(storePage, 200, "text/html; charset=utf-8", "index"));\n    if (path === "/.well-known/security.txt") return quiet(respond(securityTxt(originOf(url), now.getTime()), 200, "text/plain; charset=utf-8", "index"));');
swap('  if (path === "/login") return gate(',
  '  if (path === "/openapi.json" || path === "/swagger.json") {\n    return tracked(JSON.stringify(openapiSpec(originOf(url), week), null, 2), 200, "application/json; charset=utf-8", quietHit("openapi_spec"));\n  }\n  if (path === "/login") return gate(');
swap("const html = loginPage({ title, kicker, failed, action });", "const html = loginPage({ title, kicker, failed, action, origin: originOf(new URL(request.url)) });");
swap('    jsonl_dump: "Export JSONL",', '    jsonl_dump: "Export JSONL",\n    openapi_spec: "Spécification OpenAPI",');
swap('    jsonl_dump: "JSONL export",', '    jsonl_dump: "JSONL export",\n    openapi_spec: "OpenAPI spec",');


// ---- dashboard DA: light, sober, no yellow ----
region("var DASH_CSS = " + BT, BT + ";\n", "var DASH_CSS = " + JSON.stringify("\n" + DASH_THEME + "\n") + ";\n", true);
swap('<meta name="theme-color" content="#10110e">', '<meta name="theme-color" content="#f6f7f9">');
{
  const a = src.indexOf("var DASH_ICON = encodeURIComponent(");
  const b = src.indexOf(");", a);
  if (a < 0 || b < 0 || src.split("var DASH_ICON = encodeURIComponent(").length !== 2) throw new Error("dash icon");
  src = src.slice(0, a) + "var DASH_ICON = encodeURIComponent(" + JSON.stringify(DASH_ICON_NEW) + src.slice(b);
}


// ---- v5 "qui / quoi": anonymized network operator (ASN org) + sanitized requested path ----
{
  const { UA_AND_CONTEXT, FEED_FN, WHO_CSS } = await import("./who.mjs");
  region("var RULES = [", '__name(uaFamily, "uaFamily");', UA_AND_CONTEXT.trimEnd() + "\n", true);
  swap('var SQL_INSERT_ACTIVITY = "INSERT INTO activity (ts, lure, country, ua, identities, bytes, dump) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)";',
       'var SQL_INSERT_ACTIVITY = "INSERT INTO activity (ts, lure, country, ua, identities, bytes, dump, asn_org, path) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)";');
  swap('var SQL_SELECT_ACTIVITY = "SELECT id, ts, lure, country, ua, identities, bytes, dump FROM activity ORDER BY id DESC LIMIT 40";',
       'var SQL_SELECT_ACTIVITY = "SELECT id, ts, lure, country, ua, identities, bytes, dump, asn_org, path FROM activity ORDER BY id DESC LIMIT 40";');
  swap('  await db.prepare(SQL_INSERT_ACTIVITY).bind((/* @__PURE__ */ new Date()).toISOString(), lure, country, ua, identities, bytes, dumps).run();',
       '  const asnOrg = operatorOf(request);\n  const reqPath = pathOf(request);\n  await db.prepare(SQL_INSERT_ACTIVITY).bind((/* @__PURE__ */ new Date()).toISOString(), lure, country, ua, identities, bytes, dumps, asnOrg, reqPath).run();');
  swap('    activity,\n    empty: raw.requests === 0',
       '    activity,\n    top_operators: named(topOperators(raw.activity), (name) => name, lang),\n    empty: raw.requests === 0');
  swap('    ua: row.ua,\n    identities: row.identities,\n    identitiesLabel: num(row.identities),',
       '    ua: row.ua,\n    asn_org: storedText(row.asn_org, 48),\n    path: storedText(row.path, 64),\n    identities: row.identities,\n    identitiesLabel: num(row.identities),');
  // dashboard copy
  swap('  feedTitle: "Activit\\xE9 anonymis\\xE9e",',
       '  feedTitle: "Activit\\xE9 anonymis\\xE9e",\n  feedNote: "Qui et quoi : chemin exact sond\\xE9, pays, famille de client/bot et op\\xE9rateur r\\xE9seau public (ASN). Aucune adresse IP n\\u2019est stock\\xE9e : seulement l\\u2019organisation ASN publique, le chemin demand\\xE9 (sans param\\xE8tres), le code pays et la famille de User-Agent.",\n  opsTitle: "Principaux op\\xE9rateurs r\\xE9seau (activit\\xE9 r\\xE9cente)",');
  swap('  feedTitle: "Anonymized activity",',
       '  feedTitle: "Anonymized activity",\n  feedNote: "Who and what: exact path probed, country, client/bot family and public network operator (ASN). No IP address is stored: only the public ASN organization, the requested path (without parameters), the country code and the User-Agent family.",\n  opsTitle: "Top network operators (recent activity)",');
  // server-side feed rendering
  swap("function dashboardPage(opts) {", FEED_FN + "function dashboardPage(opts) {");
  region("  const activity = s.activity.length ? s.activity.map((row) => {", "  }).join(\"\") : `<li>${esc(t.feedEmpty)}</li>`;",
    "  const activity = s.activity.length ? s.activity.map((row) => feedItem(row, t)).join(\"\") : `<li>${esc(t.feedEmpty)}</li>`;\n  const ops = (s.top_operators || []).length ? `<div class=\"ops\"><p class=\"ops-title\">${esc(t.opsTitle)}</p><ul class=\"uas\" id=\"operators\">${listItems(s.top_operators, t.empty)}</ul></div>` : \"\";",
    true);
  swap('    <h2>${esc(t.feedTitle)}</h2>\n    <ol class="feed" id="activity">${activity}</ol>',
       '    <h2>${esc(t.feedTitle)}</h2>\n    <p class="fine" id="feed-note">${esc(t.feedNote)}</p>\n    <ol class="feed" id="activity">${activity}</ol>\n    ${ops}');
  // client-side feed rendering
  region("  function renderFeed(ol, rows) {", "  function apply(data) {", String.raw`  function renderFeed(ol, rows) {
    if (!ol) return;
    ol.replaceChildren();
    var list = rows || [];
    if (!list.length) { var li0 = document.createElement("li"); li0.textContent = UI.feedEmpty; ol.appendChild(li0); return; }
    list.forEach(function (r) {
      var li = document.createElement("li");
      var time = document.createElement("span"); time.className = "feed-time"; time.textContent = r.timeLabel;
      var what = document.createElement("span"); what.className = "feed-what"; what.textContent = r.lureLabel;
      if (r.path) { var code = document.createElement("code"); code.className = "feed-path"; code.textContent = r.path; what.appendChild(code); }
      if (r.identities) what.appendChild(document.createTextNode(" \u00B7 " + r.identitiesLabel + " " + UI.profilesWord));
      var who = document.createElement("span"); who.className = "feed-who"; who.textContent = r.countryLabel + " \u00B7 " + r.ua;
      if (r.asn_org) { var op = document.createElement("span"); op.className = "feed-op"; op.textContent = r.asn_org; who.appendChild(op); }
      li.appendChild(time); li.appendChild(what); li.appendChild(who);
      ol.appendChild(li);
    });
  }
  function renderOperators(rows) {
    var ul = $("operators");
    if (!ul) return;
    renderPairs(ul, rows || [], "");
    var box = ul.parentNode;
    if (box) box.hidden = !(rows && rows.length);
  }
`, false);
  swap('    renderFeed($("activity"), data.activity);\n    setText("rotation-badge"', '    renderFeed($("activity"), data.activity);\n    renderOperators(data.top_operators);\n    setText("rotation-badge"');
  swap("  generateIdentity,\n  rotationKeys,", "  generateIdentity,\n  uaFamily,\n  operatorOf,\n  cleanPath,\n  rotationKeys,");
  swap("${DASH_CSS}</style>", "${DASH_CSS}\n" + WHO_CSS + "</style>");
}

fs.writeFileSync(D + "worker/index.js", src);
console.log("written", src.length);
