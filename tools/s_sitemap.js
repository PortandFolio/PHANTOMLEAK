var INDEXNOW_KEY = "5f62beb42b861cbdcb5bd8e68068bd10";
function dumpName(kind, week) {
  if (kind === "sql") return "quenhold_kyc_" + week + ".sql";
  if (kind === "custody") return "custody_export_" + week + ".csv";
  if (kind === "jsonl") return "vault_balances_" + week + ".jsonl";
  return "quenhold_clients_" + week + ".csv";
}
function sitemapPaths(week) {
  return [
    "/",
    "/about",
    "/security",
    "/docs",
    "/status",
    "/changelog",
    "/llms.txt",
    "/openapi.json",
    "/swagger.json",
    "/login",
    "/.well-known/security.txt",
    "/backups/",
    "/backups/" + dumpName("sql", week),
    "/backups/" + dumpName("custody", week),
    "/backups/" + dumpName("jsonl", week)
  ];
}
function sitemapXml(origin, week) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = sitemapPaths(week).map(function (path) { return "  <url><loc>" + origin + path + "</loc><lastmod>" + today + "</lastmod></url>"; }).join("\n");
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "\n</urlset>\n";
}
