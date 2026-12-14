// v6 "blind-scanner aliases": runs AFTER patch_v5.mjs (see tools/build.sh).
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
function region(start, end, replacement, inclusive) {
  if (count(src, start) !== 1) throw new Error("start marker not unique: " + start + " x" + count(src, start));
  const a = src.indexOf(start);
  const b = src.indexOf(end, a + start.length);
  if (b < 0) throw new Error("end marker missing: " + end);
  src = src.slice(0, a) + replacement + src.slice(inclusive ? b + end.length : b);
}

// 1. replace the plain backups index with the realistic directory listing + alias helpers
region("function backupsIndex(week) {", '__name(backupsIndex, "backupsIndex");', fs.readFileSync(T + "s_aliases.js", "utf8") + '__name(backupsIndex, "backupsIndex");', true);

// 2. routes: directory listings (with or without trailing slash, stripped by normalize) and aliases, before the 404 probe
swap('  if (path === "/backups") {\n    return tracked(backupsIndex(week), 200, "text/html; charset=utf-8", quietHit("backups_index"));\n  }',
     '  if (LISTING_DIRS.has(path)) {\n    return tracked(backupsIndex(week, path), 200, "text/html; charset=utf-8", quietHit("backups_index"));\n  }');
swap('  return tracked(notFoundPage(), 404, "text/html; charset=utf-8", quietHit("probe"));\n}\n__name(handle, "handle");',
     '  if (method === "GET" || method === "HEAD") {\n    const alias = aliasKind(path);\n    if (alias) return serveAlias(alias, path, url, week, now);\n  }\n  return tracked(notFoundPage(), 404, "text/html; charset=utf-8", quietHit("probe"));\n}\n__name(handle, "handle");');

// 3. feed labels for the new lure names
swap('    jsonl_dump: "Export JSONL",\n    openapi_spec: "Spécification OpenAPI",',
     '    jsonl_dump: "Export JSONL",\n    csv_export: "Export CSV",\n    jsonl_export: "Export JSONL",\n    api_export: "Export API / JSON",\n    openapi_spec: "Spécification OpenAPI",');
swap('    jsonl_dump: "JSONL export",\n    openapi_spec: "OpenAPI spec",',
     '    jsonl_dump: "JSONL export",\n    csv_export: "CSV export",\n    jsonl_export: "JSONL export",\n    api_export: "API / JSON export",\n    openapi_spec: "OpenAPI spec",');

// 4. analytics classification
swap('var DATA_PATH = /^\\/(?:backups?|api|graphql|openapi\\.json|swagger\\.json|export|dumps?)(?:\\/|$|\\.)|\\.(?:sql|csv|jsonl|bak|zip|gz|tar|7z|rar)$/i;',
     'var DATA_PATH = /^\\/(?:backups?|api|graphql|openapi\\.json|swagger\\.json|exports?|dumps?|sql|v1\\/users|v2\\/users)(?:\\/|$|\\.)|\\/(?:users|clients|customers|dump|backup|data)\\.json$|\\.(?:sql|csv|jsonl|bak|zip|gz|tar|7z|rar)$/i;');
swap('var DATA_LURES = /* @__PURE__ */ new Set(["users_list", "users_detail", "wallets_list", "wallets_detail", "export_csv", "sql_dump", "csv_dump", "jsonl_dump", "openapi_spec", "backups_index", "graphql"]);',
     'var DATA_LURES = /* @__PURE__ */ new Set(["users_list", "users_detail", "wallets_list", "wallets_detail", "export_csv", "sql_dump", "csv_dump", "jsonl_dump", "csv_export", "jsonl_export", "api_export", "openapi_spec", "backups_index", "graphql"]);');
swap('var BACKUP_LURES = /* @__PURE__ */ new Set(["sql_dump", "csv_dump", "jsonl_dump", "backups_index", "export_csv"]);',
     'var BACKUP_LURES = /* @__PURE__ */ new Set(["sql_dump", "csv_dump", "jsonl_dump", "backups_index", "export_csv", "csv_export", "jsonl_export"]);');
swap('var API_LURES = /* @__PURE__ */ new Set(["users_list", "users_detail", "wallets_list", "wallets_detail", "openapi_spec", "graphql"]);',
     'var API_LURES = /* @__PURE__ */ new Set(["users_list", "users_detail", "wallets_list", "wallets_detail", "openapi_spec", "graphql", "api_export"]);');
swap('  if (/^\\/backups?(?:\\/|$)|\\.(?:sql|csv|jsonl|bak|zip|gz|tar|7z|rar)$/i.test(p)) return "backup";',
     '  if (/^\\/(?:backups?|dumps?|exports?|sql)(?:\\/|$)|\\/(?:users|clients|customers|dump|backup|data)\\.json$|\\.(?:sql|csv|jsonl|bak|zip|gz|tar|7z|rar)$/i.test(p)) return "backup";');
swap('  if (/^\\/(?:api|graphql|openapi\\.json|swagger\\.json)(?:\\/|$)/i.test(p)) return "api";',
     '  if (/^\\/(?:api|graphql|openapi\\.json|swagger\\.json|v1\\/users|v2\\/users)(?:\\/|$)/i.test(p)) return "api";');

fs.writeFileSync(D + "worker/index.js", src);
console.log("v6 written", src.length);
