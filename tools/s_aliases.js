// ---- v6: classic blind-scanner backup / export aliases + open directory listings ----
var ALIAS_SQL_ROOT = /* @__PURE__ */ new Set(["/backup.sql", "/dump.sql", "/database.sql", "/db.sql", "/users.sql", "/data.sql", "/prod.sql", "/export.sql", "/clients.sql", "/customers.sql", "/kyc.sql"]);
var ALIAS_CSV_ROOT = /* @__PURE__ */ new Set(["/users.csv", "/clients.csv", "/customers.csv", "/export.csv", "/contacts.csv", "/backup.csv", "/data.csv", "/accounts.csv"]);
var ALIAS_JSONL_ROOT = /* @__PURE__ */ new Set(["/export.jsonl", "/users.jsonl", "/clients.jsonl", "/backup.jsonl", "/data.jsonl"]);
var ALIAS_JSON_ROOT = /* @__PURE__ */ new Set(["/users.json", "/clients.json", "/customers.json", "/export.json", "/dump.json", "/backup.json", "/data.json"]);
var ALIAS_API = /* @__PURE__ */ new Set(["/api/users", "/api/clients", "/api/customers", "/api/export", "/api/v1/customers", "/v1/users", "/v2/users"]);
var ALIAS_SQL_DIR = /^\/(?:backups?|dumps|exports|sql)\/[A-Za-z0-9._\/-]{1,120}\.sql$/i;
var ALIAS_CSV_DIR = /^\/(?:backups?|dumps|exports)\/[A-Za-z0-9._\/-]{1,120}\.csv$/i;
var ALIAS_JSONL_DIR = /^\/(?:backups?|dumps|exports)\/[A-Za-z0-9._\/-]{1,120}\.jsonl$/i;
var ALIAS_JSON_DIR = /^\/(?:backups?|dumps|exports)\/[A-Za-z0-9._\/-]{1,120}\.json$/i;
var LISTING_DIRS = /* @__PURE__ */ new Set(["/backups", "/backup", "/dumps", "/exports", "/sql"]);
function aliasKind(path) {
  const p = path.toLowerCase();
  if (ALIAS_SQL_ROOT.has(p) || ALIAS_SQL_DIR.test(p)) return "sql";
  if (ALIAS_CSV_ROOT.has(p) || ALIAS_CSV_DIR.test(p)) return "csv";
  if (ALIAS_JSONL_ROOT.has(p) || ALIAS_JSONL_DIR.test(p)) return "jsonl";
  if (ALIAS_JSON_ROOT.has(p) || ALIAS_JSON_DIR.test(p)) return "json";
  if (ALIAS_API.has(p)) return "api";
  return null;
}
function usersJsonl(users) {
  return users.map(function (u) { return JSON.stringify(u); }).join("\n") + "\n";
}
function aliasFileName(path) {
  const name = path.slice(path.lastIndexOf("/") + 1).replace(/[^A-Za-z0-9._-]/g, "");
  return name || "export";
}
function serveAlias(kind, path, url, week, now) {
  // slice seeded by (ISO week, pathname): distinct filenames -> distinct identity slices, stable within the week
  const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, "alias:" + path.toLowerCase(), week);
  const users = loadUsers(win.ids, now);
  const hit = { dump: true, identities: users.length, seenIds: win.ids };
  if (kind === "sql") {
    return tracked(usersSql(users, week), 200, "application/sql; charset=utf-8", { ...hit, lure: "sql_dump" }, attachment(aliasFileName(path)));
  }
  if (kind === "csv") {
    return tracked(usersCsv(users), 200, "text/csv; charset=utf-8", { ...hit, lure: "csv_export" }, attachment(aliasFileName(path)));
  }
  if (kind === "jsonl") {
    return tracked(usersJsonl(users), 200, "application/x-ndjson; charset=utf-8", { ...hit, lure: "jsonl_export" }, attachment(aliasFileName(path)));
  }
  if (kind === "json") {
    return tracked(JSON.stringify(users), 200, "application/json; charset=utf-8", { ...hit, lure: "api_export" });
  }
  const body = JSON.stringify({ object: "list", page: win.page, limit: win.limit, total: MAX_ID, data: users });
  return tracked(body, 200, "application/json; charset=utf-8", { ...hit, lure: "api_export" });
}
function listingStamp(week, name, daysBack) {
  const m = /^(\d{4})-W(\d{2})$/.exec(week);
  let monday = Date.UTC(2026, 11, 7);
  if (m) {
    const jan4 = Date.UTC(Number(m[1]), 0, 4);
    const dow = new Date(jan4).getUTCDay() || 7;
    monday = jan4 - (dow - 1) * 864e5 + (Number(m[2]) - 1) * 7 * 864e5;
  }
  const raw = rngForId(3, "listing:" + week + ":" + name);
  const r = () => raw() / 4294967296;
  const t = new Date(monday - daysBack * 864e5 + (1 + Math.floor(r() * 4)) * 36e5 + Math.floor(r() * 50) * 6e4);
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][t.getUTCMonth()];
  return String(t.getUTCDate()).padStart(2, "0") + "-" + mon + "-" + t.getUTCFullYear() + " " + String(t.getUTCHours()).padStart(2, "0") + ":" + String(t.getUTCMinutes()).padStart(2, "0");
}
function listingSize(week, name) {
  const raw = rngForId(5, "size:" + week + ":" + name);
  const r = () => raw() / 4294967296;
  const base = /\.sql$/i.test(name) ? 18400 : /\.csv$/i.test(name) ? 9100 : 12200;
  return String(base + Math.floor(r() * 2600));
}
function backupsIndex(week, dir) {
  const d = (dir || "/backups") + "/";
  const sqlOnly = d === "/sql/";
  const files = [
    [dumpName("sql", week), 0],
    [dumpName("custody", week), 0],
    [dumpName("jsonl", week), 0],
    ["backup.sql", 21],
    ["database.sql", 35],
    ["users.csv", 48],
    ["clients.json", 48],
    ["export.jsonl", 62]
  ].filter(function (f) { return !sqlOnly || /\.sql$/.test(f[0]); });
  const rows = ['<a href="../">../</a>'];
  for (const f of files) {
    const name = f[0];
    const size = listingSize(week, name);
    rows.push('<a href="' + d + name + '">' + name + "</a>" + " ".repeat(Math.max(1, 52 - name.length)) + listingStamp(week, name, f[1]) + " ".repeat(Math.max(1, 20 - size.length)) + size);
  }
  return '<!DOCTYPE html>\n<html>\n<head><title>Index of ' + d + '</title></head>\n<body>\n<h1>Index of ' + d + '</h1><hr><pre>' + rows.join("\n") + '\n</pre><hr></body>\n</html>\n';
}
