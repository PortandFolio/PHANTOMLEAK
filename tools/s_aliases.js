// Classic blind-scanner backup/export aliases and Nginx-style open directory listings.
var SQL_ALIAS_EXACT = new Set(["/backup.sql", "/dump.sql", "/database.sql", "/db.sql", "/users.sql", "/data.sql", "/prod.sql", "/export.sql", "/clients.sql", "/customers.sql", "/kyc.sql"]);
var CSV_ALIAS_EXACT = new Set(["/users.csv", "/clients.csv", "/customers.csv", "/export.csv", "/contacts.csv", "/backup.csv", "/data.csv", "/accounts.csv"]);
var JSONL_ALIAS_EXACT = new Set(["/export.jsonl", "/users.jsonl", "/clients.jsonl", "/backup.jsonl", "/data.jsonl"]);
var JSON_ALIAS_EXACT = new Set(["/users.json", "/clients.json", "/customers.json", "/export.json", "/dump.json", "/backup.json", "/data.json"]);
var API_ALIAS_EXACT = new Set(["/api/users", "/api/clients", "/api/customers", "/api/export", "/api/v1/customers", "/v1/users", "/v2/users"]);
var SQL_ALIAS_WILD = /^\/(?:backups?|dumps|exports|sql)\/[A-Za-z0-9._/-]{1,120}\.sql$/i;
var CSV_ALIAS_WILD = /^\/(?:backups|backup|dumps|exports)\/[A-Za-z0-9._/-]{1,120}\.csv$/i;
var JSONL_ALIAS_WILD = /^\/(?:backups|backup|dumps|exports)\/[A-Za-z0-9._/-]{1,120}\.jsonl$/i;
var JSON_ALIAS_WILD = /^\/(?:backups|backup|dumps|exports)\/[A-Za-z0-9._/-]{1,120}\.json$/i;
var OPEN_DIRS = new Set(["/backups", "/backup", "/dumps", "/exports", "/sql"]);
var NGINX_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function aliasKind(path) {
  const p = String(path || "");
  const low = p.toLowerCase();
  if (API_ALIAS_EXACT.has(low)) return "api";
  if (SQL_ALIAS_EXACT.has(low) || SQL_ALIAS_WILD.test(p)) return "sql";
  if (CSV_ALIAS_EXACT.has(low) || CSV_ALIAS_WILD.test(p)) return "csv";
  if (JSONL_ALIAS_EXACT.has(low) || JSONL_ALIAS_WILD.test(p)) return "jsonl";
  if (JSON_ALIAS_EXACT.has(low) || JSON_ALIAS_WILD.test(p)) return "json";
  return null;
}
function isOpenDir(path) {
  return OPEN_DIRS.has(String(path || "").toLowerCase());
}
function mondayOfIsoWeek(week) {
  const m = /^(\d{4})-W(\d{2})$/.exec(week);
  if (!m) return new Date(Date.UTC(2026, 11, 7));
  const year = Number(m[1]);
  const wk = Number(m[2]);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const dow = jan4.getUTCDay() || 7;
  return new Date(jan4.getTime() - (dow - 1) * 864e5 + (wk - 1) * 7 * 864e5);
}
function nginxStamp(name, week) {
  const offset = Number(keySeed("ngx-time:" + week + ":" + name) % 500000n) * 1000;
  const d = new Date(mondayOfIsoWeek(week).getTime() + offset);
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return dd + "-" + NGINX_MONTHS[d.getUTCMonth()] + "-" + d.getUTCFullYear() + " " + hh + ":" + mm;
}
function nginxSize(name, week) {
  return 180000 + Number(keySeed("ngx-size:" + week + ":" + name) % 7500000n);
}
function dirEntries(dir, week) {
  const names = [
    dumpName("sql", week),
    dumpName("custody", week),
    dumpName("jsonl", week),
    "backup.sql",
    "database.sql",
    "users.csv",
    "clients.json",
    "export.jsonl"
  ];
  if (dir === "/sql") return names.filter((name) => name.endsWith(".sql"));
  return names;
}
function nginxAutoindex(dir, week) {
  const shown = dir + "/";
  const lines = ['<a href="/">../</a>'];
  for (const name of dirEntries(dir, week)) {
    const gap = " ".repeat(Math.max(1, 52 - name.length));
    const size = String(nginxSize(name, week)).padStart(16, " ");
    lines.push('<a href="' + shown + name + '">' + name + "</a>" + gap + nginxStamp(name, week) + size);
  }
  return "<html>\n<head><title>Index of " + shown + "</title></head>\n<body>\n<h1>Index of " + shown + "</h1><hr><pre>" + lines.join("\n") + "\n</pre><hr></body>\n</html>\n";
}
function serveAlias(method, url, path, week, now) {
  if (method !== "GET" && method !== "HEAD") return null;
  const kind = aliasKind(path);
  if (!kind) return null;
  const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, "alias:" + path.toLowerCase(), week);
  const users = loadUsers(win.ids, now);
  const hit = { lure: kind === "sql" ? "sql_dump" : kind === "csv" ? "csv_export" : kind === "jsonl" ? "jsonl_export" : "api_export", dump: true, identities: users.length, seenIds: win.ids };
  const file = path.split("/").pop();
  if (kind === "sql") return tracked(usersSql(users, week), 200, "application/sql; charset=utf-8", hit, attachment(file));
  if (kind === "csv") return tracked(usersCsv(users), 200, "text/csv; charset=utf-8", hit, attachment(file));
  if (kind === "jsonl") {
    const body = users.map((u) => JSON.stringify(u)).join("\n") + "\n";
    return tracked(body, 200, "application/x-ndjson; charset=utf-8", hit, attachment(file));
  }
  if (kind === "json") return tracked(JSON.stringify(users), 200, "application/json; charset=utf-8", hit);
  const body = JSON.stringify({ object: "list", page: win.page, limit: win.limit, total: MAX_ID, data: users });
  return tracked(body, 200, "application/json; charset=utf-8", hit);
}
