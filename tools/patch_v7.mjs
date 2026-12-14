// v7: big streamed dumps + tarpit + premium formats + per-download canary. Runs AFTER patch_v6.mjs (see tools/build.sh).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const D = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "") + "/";
const T = D + "tools/";
let src = fs.readFileSync(D + "worker/index.js", "utf8");
function count(s, sub) { return s.split(sub).length - 1; }
function swap(from, to, times = 1) {
  if (count(src, from) !== times) throw new Error("swap marker count " + count(src, from) + " != " + times + ": " + from);
  src = src.split(from).join(to);
}
function region(start, end, replacement) {
  if (count(src, start) !== 1) throw new Error("start marker not unique: " + start + " x" + count(src, start));
  const a = src.indexOf(start);
  const b = src.indexOf(end, a + start.length);
  if (b < 0) throw new Error("end marker missing: " + end);
  src = src.slice(0, a) + replacement + src.slice(b);
}
const words = fs.readFileSync(T + "bip39_english.txt", "utf8").split("\n").filter(Boolean);
if (words.length !== 2048) throw new Error("bip39 list must have 2048 words");
const engine = fs.readFileSync(T + "s_bulk.js", "utf8").replace("__BIP39__", words.join(" ")) + "\n" + fs.readFileSync(T + "s_bulk_pool.js", "utf8");
const serve = fs.readFileSync(T + "s_bulk_serve.js", "utf8");

// 1. replace v6 aliasKind / serveAlias / loadStats with the v7 versions, add engine + routes before the handlers
region("function aliasKind(path) {", "function usersJsonl(users) {", "");
swap("function serveAlias(kind, path, url, week, now) {", "function serveAliasLegacy(kind, path, url, week, now) {");
region("async function loadStats(db, env, limit, lang) {", "// src/handlers.ts", "");
swap("// src/handlers.ts", engine + "\n" + serve + "\n// src/handlers.ts");

// 2. listing: realistic /backups/ index with part files, premium formats and sizes that match what is served
region("function backupsIndex(week, dir) {", '__name(backupsIndex, "backupsIndex");', fs.readFileSync(T + "s_bulk_listing.js", "utf8").trim() + "\n");
swap("function dumpName(kind, week) {\n", 'function dumpName(kind, week) {\n  if (kind === "combo") return "quenhold_combo_" + week + ".txt";\n  if (kind === "cards") return "quenhold_cards_" + week + ".txt";\n  if (kind === "fullz") return "customers_fullz_" + week + ".txt";\n  if (kind === "wallet") return "wallet_backups_" + week + ".txt";\n');
swap('    "/backups/" + dumpName("jsonl", week)\n  ];', '    "/backups/" + dumpName("jsonl", week),\n    "/backups/" + dumpName("combo", week),\n    "/backups/" + dumpName("fullz", week),\n    "/backups/" + dumpName("cards", week),\n    "/backups/" + dumpName("wallet", week)\n  ];');

// 3. routes
swap("  if (SQL_DUMP_PATH.test(path)) {\n    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, \"sql\", week);",
  "  if ((method === \"GET\" || method === \"HEAD\") && !hasWindowParams(url)) {\n    const std = standardBulk(path);\n    if (std) return serveBulk(std, path, url, week, now, request, env, standardName(std, week));\n  }\n  if (SQL_DUMP_PATH.test(path)) {\n    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, \"sql\", week);");
swap('  if (path === "/api/v1/export") {\n    const win = idWindow(url, 50, 200, "export", week);',
  '  if (path === "/api/v1/export") {\n    if ((method === "GET" || method === "HEAD") && !hasWindowParams(url)) return serveBulk("csv", path, url, week, now, request, env, dumpName("clients", week), "export_csv");\n    const win = idWindow(url, 50, 200, "export", week);');
swap("    if (alias) return serveAlias(alias, path, url, week, now);", "    if (alias) return serveAlias(alias, path, url, week, now, request, env);");
swap("      return quiet(inspect(url, path, now));\n    }\n",
  "      return quiet(inspect(url, path, now));\n    }\n    if (path === \"/api/dashboard/canary\") {\n      if (!db || !canSimulate(request, env)) return quiet(respond(\"not found\\n\", 404, \"text/plain; charset=utf-8\"));\n      return quiet(await canaryLookup(db, env, url));\n    }\n");

// 4. fetch: drip small lures, wait for streamed downloads before the single telemetry write
region("var index_default = {", "export {", fs.readFileSync(T + "s_fetch.js", "utf8"));

// 5. telemetry: one extra aggregate write per download (wasted seconds / premium / batch), one canary row per batch
swap('  if (blob) await db.prepare(SQL_UPSERT_SKETCH).bind("identities", blob).run();',
  '  if (blob) await db.prepare(SQL_UPSERT_SKETCH).bind("identities", blob).run();\n  await recordV7(db, hit, request);');

// 6. feed labels + classification for the new lures
swap('    csv_export: "Export CSV",', '    csv_export: "Export CSV",\n    combo_list: "Liste combo email:mot de passe",\n    fullz_sheet: "Fiches clients complètes",\n    cards_dump: "Liste de cartes bancaires",\n    wallet_backup: "Sauvegarde de portefeuilles",');
swap('    csv_export: "CSV export",', '    csv_export: "CSV export",\n    combo_list: "email:password combo list",\n    fullz_sheet: "Full-profile sheets",\n    cards_dump: "Card dump",\n    wallet_backup: "Wallet backups",');
swap('"csv_export", "jsonl_export", "api_export", "openapi_spec", "backups_index", "graphql"]);', '"csv_export", "jsonl_export", "api_export", "combo_list", "fullz_sheet", "cards_dump", "wallet_backup", "openapi_spec", "backups_index", "graphql"]);');
swap('"export_csv", "csv_export", "jsonl_export"]);', '"export_csv", "csv_export", "jsonl_export", "combo_list", "fullz_sheet", "cards_dump", "wallet_backup"]);');

// 7. exports for tests / benchmarks
swap("  MAIL_DOMAINS,\n  MAX_ID\n};", "  MAIL_DOMAINS,\n  MAX_ID,\n  bulkChunk,\n  bkCard,\n  bulkSpec,\n  bulkRowCount,\n  bkKeys,\n  bkFromTokHex,\n  bkFromTok36,\n  bkBatchId,\n  bkCandidates,\n  BK_KINDS,\n  BK_ROWS,\n  BK_AVG_BYTES,\n  BK_LOCS,\n  canaryLookup,\n  tarpitOn,\n  wasteLabel,\n  listingEntries,\n  listingBytes\n};");

fs.writeFileSync(D + "worker/index.js", src);
console.log("v7 written", src.length);
