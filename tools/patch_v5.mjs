// v5 "observatory": runs AFTER patch_v3.mjs (see tools/build.sh). Rewrites the public dashboard only.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { OBS } from "./obs_copy.mjs";
import { OBS_THEME, OBS_ICON } from "./obs_css.mjs";
const D = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "") + "/";
const T = D + "tools/";
const snip = (n) => fs.readFileSync(T + n, "utf8");
let src = fs.readFileSync(D + "worker/index.js", "utf8");
function count(s, sub) { return s.split(sub).length - 1; }
function region(start, end, replacement, inclusive) {
  if (count(src, start) !== 1) throw new Error("start marker not unique: " + start + " x" + count(src, start));
  const a = src.indexOf(start);
  const b = src.indexOf(end, a + start.length);
  if (b < 0) throw new Error("end marker missing: " + end);
  src = src.slice(0, a) + replacement + src.slice(inclusive ? b + end.length : b);
}
function swap(from, to, times = 1) {
  if (count(src, from) !== times) throw new Error("swap marker count " + count(src, from) + " != " + times + ": " + from);
  src = src.split(from).join(to);
}

// 1. analytics + copy + sources, inserted before the HTTP handlers
const chart = snip("s_chart.js");
const client = snip("s_client.js");
const block = "var OBS = " + JSON.stringify(OBS) + ";\n" +
  "var OBS_CHART_SRC = " + JSON.stringify(chart) + ";\n" +
  "var OBS_CLIENT_SRC = " + JSON.stringify(client) + ";\n" +
  chart + "\n" + snip("s_analytics.js") + "\n";
swap("// src/handlers.ts", block + "// src/handlers.ts");

// 2. telemetry: keep a bigger rolling window, prune only occasionally (fewer writes per hit than before)
swap('var SQL_PRUNE_ACTIVITY = "DELETE FROM activity WHERE id NOT IN (SELECT id FROM activity ORDER BY id DESC LIMIT 80)";',
     'var SQL_PRUNE_ACTIVITY = "DELETE FROM activity WHERE id <= (SELECT MAX(id) FROM activity) - 3000";');
swap("  await db.prepare(SQL_PRUNE_ACTIVITY).bind().run();", "  if (Math.random() < 1 / 40) await db.prepare(SQL_PRUNE_ACTIVITY).bind().run();");

// 3. page: remove old widgets, install the observatory page
region("function bars(id, rows, empty) {", '__name(dashScript, "dashScript");', "", true);
region("function dashboardPage(opts) {", '__name(dashboardPage, "dashboardPage");', snip("s_obs_page.js") + '__name(dashboardPage, "dashboardPage");', true);
region("var DASH_CSS = ", '";\n', "var DASH_CSS = " + JSON.stringify("\n" + OBS_THEME + "\n") + ";\n", true);
{
  const a = src.indexOf("var DASH_ICON = encodeURIComponent(");
  const b = src.indexOf(");", a);
  if (a < 0 || b < 0) throw new Error("dash icon");
  src = src.slice(0, a) + "var DASH_ICON = encodeURIComponent(" + JSON.stringify(OBS_ICON) + src.slice(b);
}

// 3b. cache Intl formatters (constructing them per call is the main CPU cost on a free-tier Worker)
region("function formatNum(n, lang = \"fr\") {", '__name(formatNum, "formatNum");', 'var NUM_FMT = {};\nfunction formatNum(n, lang = "fr") {\n  const f = NUM_FMT[lang] || (NUM_FMT[lang] = new Intl.NumberFormat(localeOf(lang)));\n  return f.format(Math.round(n));\n}\n', false);
region("function timeLabel(ts, lang) {", '__name(timeLabel, "timeLabel");', 'var TIME_FMT = {};\nfunction timeLabel(ts, lang) {\n  const date = new Date(ts);\n  if (Number.isNaN(date.getTime())) return ts.slice(0, 24);\n  const f = TIME_FMT[lang] || (TIME_FMT[lang] = new Intl.DateTimeFormat(localeOf(lang), { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC", hourCycle: "h23" }));\n  return f.format(date) + " UTC";\n}\n', false);
region("function percentLabel(percent, lang) {", '__name(percentLabel, "percentLabel");', 'var PCT_FMT = {};\nfunction percentLabel(percent, lang) {\n  const f = PCT_FMT[lang] || (PCT_FMT[lang] = new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 }));\n  return f.format(percent) + " %";\n}\n', false);

// 4. handlers: richer stats, one canonical observatory URL
swap("      const stats = presentStats(await readStats(db, env.ENVIRONMENT), limit, lang);\n      const html = dashboardPage({",
     "      const stats = await loadStats(db, env, limit, lang);\n      const html = dashboardPage({");
swap("        publicUrl: originOf(url) + path,", '        publicUrl: originOf(url) + "/live",\n        canonicalUrl: originOf(url) + "/live",');
swap("      return quiet(json(presentStats(await readStats(db, env.ENVIRONMENT), dailySoftLimit(env.DAILY_SOFT_LIMIT), lang)));",
     "      return quiet(json(await loadStats(db, env, dailySoftLimit(env.DAILY_SOFT_LIMIT), lang)));");
swap("  generateIdentity,\n  uaFamily,", "  generateIdentity,\n  classifyHit,\n  pathCategory,\n  uaFamily,");

fs.writeFileSync(D + "worker/index.js", src);
console.log("v5 written", src.length);
