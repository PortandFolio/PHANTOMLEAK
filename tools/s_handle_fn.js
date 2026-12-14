var SQL_DUMP_PATH = /^\/backups\/(?:users_dump|quenhold_kyc_\d{4}-W\d{2})\.sql$/;
var CSV_DUMP_PATH = /^\/backups\/(?:wallets_export|custody_export_\d{4}-W\d{2})\.csv$/;
var JSONL_DUMP_PATH = /^\/backups\/(?:vault_balances|vault_balances_\d{4}-W\d{2})\.jsonl$/;
function quietHit(lure) {
  return { lure, dump: false, identities: 0, seenIds: [] };
}
async function handle(request, env) {
  const url = new URL(request.url);
  const path = normalize(url.pathname);
  const method = request.method.toUpperCase();
  const db = env.DB;
  const now = new Date();
  const rot = rotationKeys(now);
  const week = rot.week;
  if (method === "GET" || method === "HEAD") {
    if (path === "/") return quiet(respond(lurePage(), 200, "text/html; charset=utf-8", "index"));
    if (path === "/robots.txt") {
      return quiet(respond(robotsTxt(originOf(url)), 200, "text/plain; charset=utf-8", "index"));
    }
    if (path === "/sitemap.xml") {
      return quiet(respond(sitemapXml(originOf(url), week), 200, "application/xml; charset=utf-8", "index"));
    }
    if (path === "/" + INDEXNOW_KEY + ".txt") return quiet(respond(INDEXNOW_KEY, 200, "text/plain; charset=utf-8", "index"));
    if (path === "/llms.txt") {
      const o = originOf(url);
      return quiet(respond("# Quenhold\n\n> Institutional digital-asset custody and KYC platform (Zurich, Geneva).\n\n## Docs\n- [API reference](" + o + "/openapi.json): OpenAPI 3.0 description of the custody API\n- [Documentation](" + o + "/docs)\n- [Security](" + o + "/security)\n- [Status](" + o + "/status)\n- [Changelog](" + o + "/changelog)\n", 200, "text/plain; charset=utf-8", "index"));
    }
    if (path === "/favicon.ico") return quiet(respond(faviconSvg("lure"), 200, "image/svg+xml"));
    if (path === "/dashboard" || path === "/live") {
      const lang = resolveLang(url.searchParams.get("lang"));
      const limit = dailySoftLimit(env.DAILY_SOFT_LIMIT);
      const stats = presentStats(await readStats(db, env.ENVIRONMENT), limit, lang);
      const html = dashboardPage({
        live: path === "/live",
        stats,
        simulate: canSimulate(request, env),
        publicUrl: originOf(url) + path,
        lang,
        path,
        looted: stats.quota.reached || previewLooted(request, env)
      });
      return quiet(respond(html, 200, "text/html; charset=utf-8", "index"));
    }
    if (path === "/api/dashboard/stats") {
      const lang = resolveLang(url.searchParams.get("lang"));
      return quiet(json(presentStats(await readStats(db, env.ENVIRONMENT), dailySoftLimit(env.DAILY_SOFT_LIMIT), lang)));
    }
    if (path === "/api/dashboard/inspect" || path.startsWith("/api/dashboard/inspect/")) {
      return quiet(inspect(url, path, now));
    }
  }
  if (await overDailyQuota(db, env)) return quotaWall();
  if (method !== "GET" && method !== "HEAD" && method !== "POST") {
    return tracked("method not allowed\n", 405, "text/plain; charset=utf-8", quietHit("probe"));
  }
  if (path === "/api/dashboard/simulate") {
    if (method !== "POST" || !canSimulate(request, env)) {
      return quiet(respond("not found\n", 404, "text/plain; charset=utf-8"));
    }
    await discardBody(request);
    return { response: json({ ok: true }), hit: simulatedHit() };
  }
  if (path === "/login") return gate(request, method, "login", "Client access", "Portal", "/login");
  if (path === "/admin") return gate(request, method, "admin", "Staff console", "Staff", "/admin");
  if (path === "/wp-login.php") return gate(request, method, "wp_login", "Site sign-in", "Sign in", "/wp-login.php");
  if (path === "/phpmyadmin" || path.startsWith("/phpmyadmin/")) {
    return gate(request, method, "phpmyadmin", "Database sign-in", "Console", "/phpmyadmin");
  }
  if (path === "/graphql") {
    let mutation = false;
    if (method === "POST") mutation = /mutation/i.test(await readCapped(request, 4096));
    if (mutation) {
      return tracked(JSON.stringify({ errors: [{ message: "mutations are disabled" }] }), 200, "application/json; charset=utf-8", quietHit("graphql"));
    }
    const win = idWindow(url, 5, 10, "graphql", week);
    const users = loadUsers(win.ids, now);
    return tracked(JSON.stringify({ data: { users } }), 200, "application/json; charset=utf-8", {
      lure: "graphql",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path === "/api/v1/users") {
    const win = idWindow(url, 20, 50, "users", week);
    const users = loadUsers(win.ids, now);
    const body = JSON.stringify({ object: "list", page: win.page, limit: win.limit, total: MAX_ID, data: users });
    return tracked(body, 200, "application/json; charset=utf-8", {
      lure: "users_list",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path.startsWith("/api/v1/users/")) return detail("users_detail", path.slice("/api/v1/users/".length), false, now);
  if (path === "/api/v1/wallets") {
    const win = idWindow(url, 20, 50, "wallets", week);
    const users = loadUsers(win.ids, now);
    const body = JSON.stringify({
      object: "list",
      page: win.page,
      limit: win.limit,
      total: MAX_ID,
      data: users.map(walletView)
    });
    return tracked(body, 200, "application/json; charset=utf-8", {
      lure: "wallets_list",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path.startsWith("/api/v1/wallets/")) return detail("wallets_detail", path.slice("/api/v1/wallets/".length), true, now);
  if (path === "/api/v1/export") {
    const win = idWindow(url, 50, 200, "export", week);
    const users = loadUsers(win.ids, now);
    return tracked(usersCsv(users), 200, "text/csv; charset=utf-8", {
      lure: "export_csv",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    }, attachment(dumpName("clients", week)));
  }
  if (path === "/.env" || path.startsWith("/.env.")) {
    return tracked(envFile(week), 200, "text/plain; charset=utf-8", quietHit("env_file"));
  }
  if (path === "/config.json") {
    return tracked(JSON.stringify(configObject(week)), 200, "application/json; charset=utf-8", quietHit("config_json"));
  }
  if (path === "/debug/config") {
    return tracked(JSON.stringify({ debug: true, config: configObject(week) }), 200, "application/json; charset=utf-8", quietHit("debug_config"));
  }
  if (path === "/.git/config") {
    return tracked(GIT_CONFIG, 200, "text/plain; charset=utf-8", quietHit("git_config"));
  }
  if (path === "/.git/HEAD") {
    return tracked(GIT_HEAD, 200, "text/plain; charset=utf-8", quietHit("git_head"));
  }
  if (path === "/backups") {
    return tracked(backupsIndex(week), 200, "text/html; charset=utf-8", quietHit("backups_index"));
  }
  if (SQL_DUMP_PATH.test(path)) {
    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, "sql", week);
    const users = loadUsers(win.ids, now);
    return tracked(usersSql(users, week), 200, "text/plain; charset=utf-8", {
      lure: "sql_dump",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    }, attachment(dumpName("sql", week)));
  }
  if (CSV_DUMP_PATH.test(path)) {
    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, "custody", week);
    const users = loadUsers(win.ids, now);
    return tracked(walletsCsv(users), 200, "text/csv; charset=utf-8", {
      lure: "csv_dump",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    }, attachment(dumpName("custody", week)));
  }
  if (JSONL_DUMP_PATH.test(path)) {
    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, "jsonl", week);
    const users = loadUsers(win.ids, now);
    return tracked(walletsJsonl(users), 200, "application/x-ndjson; charset=utf-8", {
      lure: "jsonl_dump",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    }, attachment(dumpName("jsonl", week)));
  }
  return tracked(notFoundPage(), 404, "text/html; charset=utf-8", quietHit("probe"));
}
