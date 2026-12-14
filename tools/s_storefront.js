var Q_BRAND = "Quenhold Digital Custody AG";
var STORE_NAV = [
  ["/", "Home"],
  ["/about", "About"],
  ["/security", "Security"],
  ["/docs", "Developers"],
  ["/status", "Status"],
  ["/changelog", "Changelog"]
];
function ldJson(objects) {
  return objects.map(function (o) {
    return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "<\/script>";
  }).join("\n");
}
function storeShell(opts) {
  const origin = opts.origin || "";
  const canonical = opts.path ? origin + (opts.path === "/" ? "/" : opts.path) : "";
  const robots = opts.robots === "noindex" ? "noindex" : "index, follow";
  const title = opts.title;
  const desc = opts.description || (Q_BRAND + " provides institutional custody and treasury infrastructure for digital assets.");
  const nav = STORE_NAV.map(function (n) {
    return '<a href="' + n[0] + '"' + (n[0] === opts.path ? ' aria-current="page"' : "") + ">" + n[1] + "</a>";
  }).join("");
  const foot = STORE_NAV.map(function (n) { return '<a href="' + n[0] + '">' + n[1] + "</a>"; }).join("") +
    '<a href="/login">Client portal</a><a href="/openapi.json">OpenAPI</a><a href="/.well-known/security.txt">security.txt</a>';
  const ld = opts.jsonld && opts.jsonld.length ? ldJson(opts.jsonld) : ldJson([{ "@context": "https://schema.org", "@type": "WebPage", name: title, description: desc, isPartOf: { "@type": "WebSite", name: Q_BRAND } }]);
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    "<title>" + esc(title) + "</title>\n" +
    '<meta name="description" content="' + esc(desc) + '">\n' +
    '<meta name="robots" content="' + robots + '">\n' +
    (canonical ? '<link rel="canonical" href="' + esc(canonical) + '">\n' : "") +
    '<meta property="og:site_name" content="' + esc(Q_BRAND) + '">\n' +
    '<meta property="og:type" content="website">\n' +
    '<meta property="og:title" content="' + esc(title) + '">\n' +
    '<meta property="og:description" content="' + esc(desc) + '">\n' +
    (canonical ? '<meta property="og:url" content="' + esc(canonical) + '">\n' : "") +
    '<meta property="og:locale" content="en_GB">\n' +
    '<meta name="twitter:card" content="summary">\n' +
    '<meta name="twitter:title" content="' + esc(title) + '">\n' +
    '<meta name="twitter:description" content="' + esc(desc) + '">\n' +
    '<meta name="theme-color" content="#0f1b2d">\n' +
    '<link rel="icon" href="data:image/svg+xml,' + LURE_ICON + '">\n' +
    "<style>" + LURE_CSS + "</style>\n" + ld + "\n</head>\n<body>\n" +
    (opts.comment ? "<!-- " + opts.comment + " -->\n" : "") +
    '<a class="skip" href="#main">Skip to content</a>\n' +
    '<header class="nav"><a class="wordmark" href="/">Quenhold<span>Digital Custody AG</span></a><nav aria-label="Primary">' + nav + '</nav><a class="button small" href="/login">Client portal</a></header>\n' +
    '<main id="main">' + opts.main + "</main>\n" +
    '<footer class="foot"><div class="foot-brand"><strong>' + Q_BRAND + '</strong><span>Zurich &middot; Geneva</span><span>Staging &amp; partner integration environment &middot; Non-production instance.</span></div><nav aria-label="Footer">' + foot + "</nav></footer>\n</body>\n</html>";
}
function lureShell(title, main, robots) {
  return storeShell({ title, main, robots });
}
__name(lureShell, "lureShell");
function loginPage(opts) {
  return storeShell({
    title: opts.title + " - " + Q_BRAND,
    description: Q_BRAND + " " + opts.title.toLowerCase() + ". Sign in with your institutional credentials.",
    path: opts.action,
    origin: opts.origin,
    robots: "index",
    main: '<section class="card">' +
      '<p class="eyebrow">' + esc(opts.kicker) + "</p>" +
      "<h1>" + esc(opts.title) + "</h1>" +
      "<p>Do not type a password you use anywhere else. This form does not open an account. What you submit is discarded and is not stored.</p>" +
      (opts.failed ? '<p class="err">Those credentials were not accepted.</p>' : "") +
      '<form method="post" action="' + esc(opts.action) + '" autocomplete="off">' +
      '<label for="email">Work email</label>' +
      '<input id="email" name="email" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<label for="password">Passphrase</label>' +
      '<input id="password" name="password" type="password" autocomplete="off">' +
      '<button class="button" type="submit">Continue</button>' +
      "</form></section>"
  });
}
__name(loginPage, "loginPage");
function notFoundPage() {
  return storeShell({
    title: "Page not found - " + Q_BRAND,
    robots: "noindex",
    main: '<section class="hero"><p class="eyebrow">404</p><h1>Page not found.</h1><p class="deck">That address is not part of this site.</p><div class="actions"><a class="button" href="/">Back to Quenhold</a></div></section>'
  });
}
__name(notFoundPage, "notFoundPage");

function isoDay(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}
function orgLd(origin) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Quenhold",
    legalName: Q_BRAND,
    url: origin + "/",
    description: "Institutional custody and treasury infrastructure for digital assets.",
    address: { "@type": "PostalAddress", addressLocality: "Zurich", addressCountry: "CH" },
    contactPoint: { "@type": "ContactPoint", contactType: "security", email: "security@quenhold-custody.workers.dev" }
  };
}
function siteLd(origin) {
  return { "@context": "https://schema.org", "@type": "WebSite", name: Q_BRAND, url: origin + "/", inLanguage: "en" };
}
function pageLd(origin, path, name, description) {
  return { "@context": "https://schema.org", "@type": "WebPage", name, description, url: origin + path, isPartOf: { "@type": "WebSite", name: Q_BRAND, url: origin + "/" } };
}
function storefrontPage(path, origin, rot) {
  const week = rot.week;
  const monday = isoDay(rot.weekStart);
  const prevMonday = isoDay(rot.weekStart - 7 * 864e5);
  const prevWeek = rotationKeys(new Date(rot.weekStart - 7 * 864e5)).week;
  const kyc = "quenhold_kyc_" + week + ".sql";
  const custody = "custody_export_" + week + ".csv";
  const vault = "vault_balances_" + week + ".jsonl";
  if (path === "/") {
    const d = "Quenhold Digital Custody AG is an institutional digital asset custody and treasury portal: segregated vaults, policy-based approvals and a treasury API for funds and family offices.";
    return storeShell({
      path, origin, title: "Quenhold - Institutional digital asset custody and treasury", description: d,
      jsonld: [orgLd(origin), siteLd(origin)],
      main: '<section class="hero"><p class="eyebrow">Digital asset custody and treasury</p>' +
        "<h1>Institutional custody for digital assets, written down.</h1>" +
        '<p class="deck">Quenhold gives funds, treasuries and family offices segregated cold storage, quorum-based approvals and a treasury API that auditors can read. No retail app. No yield product.</p>' +
        '<div class="actions"><a class="button" href="/login">Client portal</a><a class="textlink" href="/docs">Developer documentation</a><a class="textlink" href="/status">System status</a></div></section>' +
        '<section class="metrics" aria-label="Custody metrics"><div><strong>USD 4.8 bn</strong><span>assets under custody*</span></div><div><strong>312</strong><span>institutional clients*</span></div><div><strong>99.99%</strong><span>API availability, trailing 12 months*</span></div><div><strong>24/7</strong><span>operations desk, Zurich and Geneva</span></div></section>' +
        '<section class="cards"><article><h2>Segregated vaults</h2><p>Client assets are recorded apart from the funds of the firm itself, with keys held in hardware security modules and split across independent signers.</p><a class="textlink" href="/security">Security overview</a></article>' +
        '<article><h2>Treasury API</h2><p>Read balances, wallets and statements programmatically. Versioned REST endpoints, an OpenAPI description and weekly statement exports.</p><a class="textlink" href="/docs">Read the docs</a></article>' +
        '<article><h2>Audit-ready reporting</h2><p>Nightly snapshots and weekly archive exports give compliance teams a consistent, dated record of every position.</p><a class="textlink" href="/status">View archive status</a></article></section>' +
        '<section class="split"><div><p class="eyebrow">Developer overview</p><h2>One API for vault and ledger data.</h2><p>List clients, inspect a wallet, or pull the statement export. Full reference in the <a href="/docs">documentation</a>, machine-readable in <a href="/openapi.json">OpenAPI</a>.</p></div>' +
        '<pre class="code">curl -s ' + esc(origin) + '/api/v1/wallets?limit=2\ncurl -s ' + esc(origin) + '/api/v1/users/42</pre></section>' +
        '<p class="fine">*Staging snapshot metrics &mdash; synced from internal custody cluster.</p>'
    });
  }
  if (path === "/about") {
    return storeShell({
      path, origin, title: "About Quenhold - Digital asset infrastructure in Zurich and Geneva",
      description: "Quenhold Digital Custody AG builds custody and treasury infrastructure for digital assets from offices in Zurich and Geneva.",
      jsonld: [orgLd(origin), pageLd(origin, path, "About Quenhold", "Background, governance and team of Quenhold Digital Custody AG.")],
      main: '<section class="hero"><p class="eyebrow">About</p><h1>Infrastructure first, custody second.</h1><p class="deck">Quenhold Digital Custody AG was founded by engineers and risk officers who wanted digital asset safekeeping to look as dull and reliable as a vault.</p></section>' +
        '<section class="prose"><h2>Where we work</h2><p>Our engineering team sits in Zurich and our operations desk in Geneva. Both offices share one on-call rota so a client always reaches a person who can act.</p>' +
        "<h2>Governance</h2><p>A board of directors oversees risk, an independent audit committee reviews controls twice a year, and every change to a client signing policy needs two internal approvals.</p>" +
        "<h2>The team</h2><ul><li><strong>Platform engineering</strong> - vault orchestration, signing services and the treasury API.</li><li><strong>Security and risk</strong> - key ceremonies, penetration testing and incident response.</li><li><strong>Client operations</strong> - onboarding, policy changes and statement support.</li><li><strong>Compliance</strong> - client due diligence and regulatory reporting.</li></ul>" +
        '<p>Questions about our controls? See <a href="/security">Security</a> or write to <a href="mailto:security@quenhold-custody.workers.dev">security@quenhold-custody.workers.dev</a>.</p></section>'
    });
  }
  if (path === "/security") {
    return storeShell({
      path, origin, title: "Security - Quenhold custody architecture",
      description: "How Quenhold protects client assets: HSM and MPC signing, quorum approvals, segregated vaults and a nightly audit snapshot pipeline.",
      comment: "archive mirror: /backups/" + kyc,
      jsonld: [orgLd(origin), pageLd(origin, path, "Security", "Custody security architecture of Quenhold Digital Custody AG.")],
      main: '<section class="hero"><p class="eyebrow">Security</p><h1>Keys that never sit on a connected machine.</h1><p class="deck">Every movement is checked against a written client policy, approved by a quorum and signed by keys that stay inside hardware.</p></section>' +
        '<section class="cards"><article><h2>HSM and MPC signing</h2><p>Signing keys live in certified hardware security modules. Multi-party computation splits each key across independent signers so no single operator can release funds.</p></article>' +
        "<article><h2>Quorum approvals</h2><p>A withdrawal needs the approvals named in the client policy, an allowlisted destination and an amount inside the agreed band.</p></article>" +
        "<article><h2>Segregation</h2><p>Client positions are recorded apart from firm funds and reconciled against on-chain balances every night.</p></article></section>" +
        '<section class="prose"><h2>Nightly audit and snapshot pipeline</h2><p>Each night the ledger is reconciled and a read-only snapshot is written to the archive tier. Snapshots are rotated weekly and kept for audit review.</p>' +
        '<h2>Responsible disclosure</h2><p>Report suspected issues to the contact in our <a href="/.well-known/security.txt">security.txt</a>. We acknowledge reports within two business days.</p></section>'
    });
  }
  if (path === "/docs") {
    return storeShell({
      path, origin, title: "Developer documentation - Quenhold Custody API",
      description: "Reference for the Quenhold Custody API v1: users, wallets and statement exports, with OpenAPI and Swagger descriptions.",
      comment: "TODO: enforce bearer auth on /api/v1/* before general availability",
      jsonld: [orgLd(origin), {
        "@context": "https://schema.org", "@type": "WebAPI", name: "Quenhold Custody API", description: "REST API for client, wallet and statement data.",
        url: origin + "/docs", documentation: origin + "/docs", provider: { "@type": "Organization", name: Q_BRAND }, termsOfService: origin + "/security"
      }],
      main: '<section class="hero"><p class="eyebrow">Developers</p><h1>Quenhold Custody API v1</h1><p class="deck">Versioned REST endpoints for client, wallet and statement data. Machine-readable descriptions: <a href="/openapi.json">openapi.json</a> and <a href="/swagger.json">swagger.json</a>.</p></section>' +
        '<section class="prose"><h2>Endpoints</h2><table class="grid"><thead><tr><th>Method</th><th>Path</th><th>Description</th></tr></thead><tbody>' +
        '<tr><td>GET</td><td><code>/api/v1/users</code></td><td>List client records. Query: <code>page</code>, <code>limit</code> (max 50).</td></tr>' +
        '<tr><td>GET</td><td><code>/api/v1/users/:id</code></td><td>Fetch one client record by numeric id (1 to 600000000).</td></tr>' +
        '<tr><td>GET</td><td><code>/api/v1/wallets</code></td><td>List wallet balances. Query: <code>page</code>, <code>limit</code> (max 50).</td></tr>' +
        '<tr><td>GET</td><td><code>/api/v1/export</code></td><td>CSV statement export. Query: <code>page</code>, <code>limit</code> (max 200).</td></tr>' +
        '<tr><td>GET</td><td><code>/backups/</code></td><td>Index of the weekly archive exports.</td></tr></tbody></table>' +
        "<h2>Example</h2><pre class=\"code\">curl -s " + esc(origin) + "/api/v1/users?page=1&amp;limit=2\ncurl -s " + esc(origin) + "/api/v1/export?limit=50 -o statement.csv</pre>" +
        "<h2>Pagination</h2><p>Lists return <code>page</code>, <code>limit</code>, <code>total</code> and a <code>data</code> array. Identifiers are stable within a weekly archive cycle.</p>" +
        '<h2>Archives</h2><p>Weekly statement archives are published under <a href="/backups/">/backups/</a> with the ISO week in the file name.</p></section>'
    });
  }
  if (path === "/status") {
    return storeShell({
      path, origin, title: "System status - Quenhold",
      description: "Current operational status of Quenhold custody services and recent maintenance, including weekly archive rotation.",
      comment: "archive mirror: /backups/" + custody,
      jsonld: [orgLd(origin), pageLd(origin, path, "System status", "Operational status and maintenance history for Quenhold services.")],
      main: '<section class="hero"><p class="eyebrow">Status</p><h1>All systems operational.</h1><p class="deck">Last checked on ' + monday + ' (UTC). Subscribe to updates from the operations desk.</p></section>' +
        '<section class="prose"><table class="grid"><thead><tr><th>Component</th><th>Status</th></tr></thead><tbody>' +
        '<tr><td>Vault orchestration</td><td class="ok">Operational</td></tr><tr><td>Signing service</td><td class="ok">Operational</td></tr><tr><td>Treasury API</td><td class="ok">Operational</td></tr><tr><td>Statement archive</td><td class="ok">Operational</td></tr></tbody></table>' +
        "<h2>Recent maintenance</h2><ul>" +
        "<li><strong>" + monday + "</strong> - Weekly archive rotation completed. Archive set " + week + " published to <a href=\"/backups/\">/backups/</a> (" + kyc + ", " + custody + ", " + vault + ").</li>" +
        "<li><strong>" + prevMonday + "</strong> - Weekly archive rotation completed. Archive set " + prevWeek + " published; previous set retired from the archive tier.</li>" +
        "<li><strong>" + prevMonday + "</strong> - Nightly ledger snapshot job moved to the new scheduler. No client impact.</li></ul></section>"
    });
  }
  if (path === "/changelog") {
    return storeShell({
      path, origin, title: "Changelog - Quenhold release notes",
      description: "Release notes for the Quenhold Custody API and archive exports, including the weekly archive naming scheme.",
      comment: "archive mirror: /backups/" + vault,
      jsonld: [orgLd(origin), pageLd(origin, path, "Changelog", "Product release notes for Quenhold Digital Custody AG.")],
      main: '<section class="hero"><p class="eyebrow">Changelog</p><h1>Release notes</h1><p class="deck">What changed in the Quenhold platform and API.</p></section>' +
        '<section class="prose"><h2>v4.12 - ' + monday + "</h2><ul>" +
        "<li>Weekly archive exports are now named by ISO week: <code>" + kyc + "</code>, <code>" + custody + "</code> and <code>" + vault + "</code>.</li>" +
        "<li>Added the <code>/openapi.json</code> description of the Custody API.</li>" +
        "<li>Statement exports accept <code>page</code> and <code>limit</code> consistently across endpoints.</li></ul>" +
        "<h2>v4.11 - " + prevMonday + "</h2><ul><li>Archive snapshots are rotated weekly instead of monthly.</li><li>Improved reconciliation of wallet balances against on-chain data.</li></ul>" +
        "<h2>v4.10</h2><ul><li>Introduced the <code>/api/v1/wallets</code> endpoint.</li><li>Status page and security.txt published.</li></ul></section>"
    });
  }
  return null;
}
function openapiSpec(origin, week) {
  const listParams = function (max) {
    return [
      { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1 }, description: "Page number." },
      { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: max }, description: "Rows per page." }
    ];
  };
  const str = { type: "string" };
  const nstr = { type: "string", nullable: true };
  const user = {
    type: "object",
    properties: {
      id: { type: "integer" }, full_name: str, username: str, email: { type: "string", format: "email" }, phone: nstr, country: str, country_code: str, city: nstr,
      kyc_tier: { type: "string", enum: ["none", "basic", "verified", "enhanced", "institutional"] }, balance_usd: str, balance_btc: str, balance_eth: str,
      btc_bech32: str, btc_legacy: str, eth_address: str, iban: nstr, card_last4: nstr, password_hash: str, api_key: nstr, seed_phrase: str,
      created_at: { type: "string", format: "date-time" },
      transactions: { type: "array", items: { $ref: "#/components/schemas/Transaction" } }
    }
  };
  const wallet = {
    type: "object",
    properties: { id: { type: "integer" }, username: str, kyc_tier: str, balance_btc: str, balance_eth: str, balance_usd: str, btc_bech32: str, btc_legacy: str, eth_address: str, created_at: { type: "string", format: "date-time" } }
  };
  const tx = { type: "object", properties: { ref: str, at: { type: "string", format: "date-time" }, type: str, asset: str, amount: str, counterparty: str } };
  const list = function (ref) {
    return { type: "object", properties: { object: { type: "string" }, page: { type: "integer" }, limit: { type: "integer" }, total: { type: "integer", example: 600000000 }, data: { type: "array", items: { $ref: ref } } } };
  };
  const ok = function (ref) {
    return { description: "OK", content: { "application/json": { schema: { $ref: ref } } } };
  };
  return {
    openapi: "3.0.3",
    info: { title: "Quenhold Custody API", version: "4.12.0", description: "REST API of " + Q_BRAND + " for client, wallet and statement data. Weekly archive exports for ISO week " + week + " are listed under /backups/.", contact: { name: "Quenhold Security", email: "security@quenhold-custody.workers.dev", url: origin + "/security" } },
    servers: [{ url: origin, description: "Production" }],
    tags: [{ name: "clients" }, { name: "wallets" }, { name: "exports" }],
    paths: {
      "/api/v1/users": { get: { tags: ["clients"], summary: "List clients", operationId: "listUsers", parameters: listParams(50), responses: { "200": ok("#/components/schemas/UserList") } } },
      "/api/v1/users/{id}": { get: { tags: ["clients"], summary: "Get a client by id", operationId: "getUser", parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1, maximum: 600000000 } }], responses: { "200": ok("#/components/schemas/User"), "404": { description: "Not found" } } } },
      "/api/v1/wallets": { get: { tags: ["wallets"], summary: "List wallets", operationId: "listWallets", parameters: listParams(50), responses: { "200": ok("#/components/schemas/WalletList") } } },
      "/api/v1/export": { get: { tags: ["exports"], summary: "Statement export (CSV)", operationId: "exportStatements", parameters: listParams(200), responses: { "200": { description: "CSV file", content: { "text/csv": { schema: { type: "string" } } } } } } },
      "/backups/": { get: { tags: ["exports"], summary: "Index of weekly archive exports", description: "Lists quenhold_kyc_" + week + ".sql, custody_export_" + week + ".csv and vault_balances_" + week + ".jsonl.", operationId: "listArchives", responses: { "200": { description: "HTML index", content: { "text/html": { schema: { type: "string" } } } } } } }
    },
    components: { schemas: { User: user, Wallet: wallet, Transaction: tx, UserList: list("#/components/schemas/User"), WalletList: list("#/components/schemas/Wallet") } }
  };
}
function securityTxt(origin, nowMs) {
  const expires = new Date(nowMs + 365 * 864e5).toISOString().replace(/[.]\d{3}Z$/, "Z");
  return [
    "Contact: mailto:security@quenhold-custody.workers.dev",
    "Expires: " + expires,
    "Preferred-Languages: en",
    "Canonical: " + origin + "/.well-known/security.txt",
    "Policy: " + origin + "/security",
    ""
  ].join("\n");
}
function robotsTxt(origin) {
  return [
    "User-agent: *",
    "Allow: /",
    "Allow: /about",
    "Allow: /security",
    "Allow: /docs",
    "Allow: /status",
    "Allow: /changelog",
    "Allow: /openapi.json",
    "",
    "Disallow: /backups/",
    "Disallow: /api/v1/export",
    "Disallow: /api/v1/users",
    "Disallow: /api/v1/wallets",
    "Disallow: /debug/config",
    "Disallow: /admin",
    "Disallow: /.env",
    "Disallow: /.git/config",
    "Disallow: /wp-admin/",
    "Disallow: /wp-login.php",
    "Disallow: /xmlrpc.php",
    "Disallow: /wp-json/wp/v2/users",
    "Disallow: /phpmyadmin/",
    "Disallow: /pma/",
    "Disallow: /adminer.php",
    "Disallow: /actuator/",
    "Disallow: /server-status",
    "Disallow: /phpinfo.php",
    "Disallow: /.aws/",
    "Disallow: /.docker/",
    "Disallow: /.env.production",
    "Disallow: /.env.backup",
    "Disallow: /tg.php",
    "Disallow: /sendmail.php",
    "",
    "Sitemap: " + origin + "/sitemap.xml",
    ""
  ].join("\n");
}
__name(robotsTxt, "robotsTxt");
