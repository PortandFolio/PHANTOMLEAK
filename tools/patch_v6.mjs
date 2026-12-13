// v6 aliases: classic blind-scanner backup/export paths and Nginx-style open directories.
// Runs AFTER patch_v5.mjs (see tools/build.sh).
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

const snippet = fs.readFileSync(T + "s_aliases.js", "utf8").trimEnd() + "\n";
swap("var SQL_DUMP_PATH = ", snippet + "var SQL_DUMP_PATH = ");
swap(
  `  return tracked(notFoundPage(), 404, "text/html; charset=utf-8", quietHit("probe"));`,
  `  const aliased = serveAlias(method, url, path, week, now);
  if (aliased) return aliased;
  return tracked(notFoundPage(), 404, "text/html; charset=utf-8", quietHit("probe"));`
);
swap(
  `  if (path === "/backups") {
    return tracked(backupsIndex(week), 200, "text/html; charset=utf-8", quietHit("backups_index"));
  }`,
  `  if (isOpenDir(path)) {
    if (method !== "GET" && method !== "HEAD") {
      return tracked(notFoundPage(), 404, "text/html; charset=utf-8", quietHit("probe"));
    }
    return tracked(nginxAutoindex(path, week), 200, "text/html; charset=utf-8", quietHit("backups_index"));
  }`
);
swap(
  `    backups_index: "Index des sauvegardes",`,
  `    backups_index: "Index des sauvegardes",
    csv_export: "CSV classique",
    jsonl_export: "JSONL classique",
    api_export: "Liste API",`
);
swap(
  `    backups_index: "Backup index",`,
  `    backups_index: "Backup index",
    csv_export: "Classic CSV",
    jsonl_export: "Classic JSONL",
    api_export: "API list",`
);

fs.writeFileSync(D + "worker/index.js", src);
console.log("v6 written", src.length);
