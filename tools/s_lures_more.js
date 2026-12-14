// ---- v7 extra lure paths: cheap static decoys, nothing submitted is ever read, stored or relayed ----
function lmHtml(title, body, css) {
  return "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>" + title + "</title>\n<style>" + css + "</style>\n</head>\n<body>\n" + body + "\n</body>\n</html>\n";
}
var LM_WP_CSS = "body{background:#f0f0f1;color:#3c434a;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;font-size:14px;margin:0}#login{width:320px;margin:8% auto 0;padding:20px 0}h1 a{display:block;text-align:center;color:#2c3338;font-size:22px;text-decoration:none;margin-bottom:24px}form{background:#fff;border:1px solid #c3c4c7;padding:24px;box-shadow:0 1px 3px rgba(0,0,0,.04)}label{display:block;margin-bottom:3px}input[type=text],input[type=password]{width:100%;box-sizing:border-box;font-size:20px;padding:3px 8px;margin:0 0 16px;border:1px solid #8c8f94}.button{background:#2271b1;border:1px solid #2271b1;color:#fff;padding:6px 14px;border-radius:3px;float:right;cursor:pointer}#login_error{border-left:4px solid #d63638;background:#fff;padding:12px;margin:0 0 16px;box-shadow:0 1px 1px rgba(0,0,0,.04)}#nav{padding:0 24px;margin:16px 0}#nav a{color:#50575e}";
function lmWpLogin(failed) {
  const err = failed ? "<div id=\"login_error\"><strong>Error:</strong> The username or password you entered is incorrect. <a href=\"/wp-login.php?action=lostpassword\">Lost your password?</a></div>\n" : "";
  return lmHtml("Log In &lsaquo; Quenhold Insights &#8212; WordPress", "<div id=\"login\">\n<h1><a href=\"/\">Quenhold Insights</a></h1>\n" + err + "<form name=\"loginform\" id=\"loginform\" action=\"/wp-login.php\" method=\"post\">\n<p><label for=\"user_login\">Username or Email Address</label><input type=\"text\" name=\"log\" id=\"user_login\" autocomplete=\"username\"></p>\n<p><label for=\"user_pass\">Password</label><input type=\"password\" name=\"pwd\" id=\"user_pass\" autocomplete=\"current-password\"></p>\n<p><label><input name=\"rememberme\" type=\"checkbox\" id=\"rememberme\" value=\"forever\"> Remember Me</label></p>\n<p class=\"submit\"><input type=\"submit\" name=\"wp-submit\" id=\"wp-submit\" class=\"button\" value=\"Log In\"><input type=\"hidden\" name=\"redirect_to\" value=\"/wp-admin/\"></p>\n</form>\n<p id=\"nav\"><a href=\"/wp-login.php?action=lostpassword\">Lost your password?</a></p>\n</div>", LM_WP_CSS);
}
var LM_PMA_CSS = "body{background:#fff;color:#444;font-family:sans-serif;font-size:13px;margin:0}#pma{width:420px;margin:60px auto}h1{font-weight:normal;color:#235a81;font-size:2em;text-align:center}fieldset{border:1px solid #aaa;border-radius:4px;padding:12px 16px;margin:12px 0;background:#f3f3f3}legend{font-weight:bold;color:#235a81;padding:0 6px}label{display:inline-block;width:110px}input[type=text],input[type=password],select{width:230px}.err{background:#fee;border:1px solid #c33;padding:8px 12px;border-radius:3px;margin:12px 0;color:#900}.go{text-align:right}small{color:#888;display:block;text-align:center;margin-top:24px}";
function lmPma(failed, action) {
  const err = failed ? "<div class=\"err\">mysqli::real_connect(): (HY000/1045): Access denied for user (using password: YES)</div>\n" : "";
  return lmHtml("phpMyAdmin", "<div id=\"pma\">\n<h1>Welcome to <span style=\"color:#f90\">phpMyAdmin</span></h1>\n" + err + "<form method=\"post\" action=\"" + action + "\" name=\"login_form\">\n<fieldset><legend>Log in</legend>\n<p><label for=\"input_username\">Username:</label><input type=\"text\" name=\"pma_username\" id=\"input_username\" autocomplete=\"username\"></p>\n<p><label for=\"input_password\">Password:</label><input type=\"password\" name=\"pma_password\" id=\"input_password\" autocomplete=\"current-password\"></p>\n<p><label for=\"select_server\">Server Choice:</label><select name=\"server\" id=\"select_server\"><option value=\"1\" selected>db-01.quenhold.internal</option></select></p>\n</fieldset>\n<p class=\"go\"><input type=\"submit\" value=\"Go\" id=\"input_go\"></p>\n</form>\n<small>phpMyAdmin 5.2.1</small>\n</div>", LM_PMA_CSS);
}
var LM_ADM_CSS = "body{background:#eee;font:90% Verdana,Arial,Helvetica,sans-serif;color:#000;margin:0}#content{margin:40px auto;width:480px;background:#fff;padding:20px 30px;border:1px solid #ccc}h1{font-size:150%;margin:0 0 .8em;color:#fff;background:#4b6e91;padding:.4em .8em}table{width:100%}th{text-align:left;width:30%}.error{background:#fdd;color:#900;padding:.5em .8em;margin:0 0 1em}";
function lmAdminer(failed) {
  const err = failed ? "<p class=\"error\">Invalid credentials.</p>\n" : "";
  return lmHtml("Login - Adminer", "<div id=\"content\">\n<h1>Adminer 4.8.1</h1>\n<h2>Login</h2>\n" + err + "<form action=\"/adminer.php\" method=\"post\">\n<table>\n<tr><th>System</th><td><select name=\"auth[driver]\"><option value=\"server\" selected>MySQL</option><option value=\"pgsql\">PostgreSQL</option></select></td></tr>\n<tr><th>Server</th><td><input name=\"auth[server]\" value=\"db-01.quenhold.internal\"></td></tr>\n<tr><th>Username</th><td><input name=\"auth[username]\" autocapitalize=\"off\"></td></tr>\n<tr><th>Password</th><td><input type=\"password\" name=\"auth[password]\"></td></tr>\n<tr><th>Database</th><td><input name=\"auth[db]\"></td></tr>\n</table>\n<p><input type=\"submit\" value=\"Login\"></p>\n</form>\n</div>", LM_ADM_CSS);
}
var LM_PHPINFO_ROWS = [["System", "Linux app-01 5.15.0-91-generic #101-Ubuntu SMP x86_64"], ["Build Date", "Nov 23 2026 10:12:41"], ["Server API", "FPM/FastCGI"], ["Virtual Directory Support", "disabled"], ["Configuration File (php.ini) Path", "/etc/php/8.2/fpm"], ["Loaded Configuration File", "/etc/php/8.2/fpm/php.ini"], ["Scan this dir for additional .ini files", "/etc/php/8.2/fpm/conf.d"], ["PHP API", "20220829"], ["PHP Extension", "20220829"], ["Zend Extension", "420220829"], ["Thread Safety", "disabled"], ["Zend Memory Manager", "enabled"], ["IPv6 Support", "enabled"], ["Registered PHP Streams", "https, ftps, compress.zlib, php, file, glob, data, http, ftp, phar"]];
var LM_PHPINFO_CFG = [["display_errors", "Off"], ["error_log", "/var/log/php8.2-fpm.log"], ["expose_php", "On"], ["memory_limit", "256M"], ["max_execution_time", "30"], ["open_basedir", "no value"], ["post_max_size", "32M"], ["upload_max_filesize", "32M"], ["session.save_path", "/var/lib/php/sessions"], ["disable_functions", "no value"], ["allow_url_fopen", "On"], ["date.timezone", "Europe/Zurich"]];
function lmPhpinfo() {
  const rows = function (list) { return list.map(function (r) { return "<tr><td class=\"e\">" + r[0] + "</td><td class=\"v\">" + r[1] + "</td></tr>"; }).join("\n"); };
  return lmHtml("phpinfo()", "<div class=\"center\">\n<table><tr class=\"h\"><td><h1 class=\"p\">PHP Version 8.2.12</h1></td></tr></table>\n<table>\n" + rows(LM_PHPINFO_ROWS) + "\n</table>\n<h2>Core</h2>\n<table>\n" + rows(LM_PHPINFO_CFG) + "\n</table>\n<h2>Environment</h2>\n<table>\n" + rows([["APP_ENV", "production"], ["DOCUMENT_ROOT", "/var/www/quenhold/public"], ["SERVER_SOFTWARE", "nginx/1.24.0"], ["HOSTNAME", "app-01.quenhold.internal"]]) + "\n</table>\n<p class=\"v\">This program makes use of the Zend Scripting Language Engine: Zend Engine v4.2.12, Copyright (c) Zend Technologies</p>\n</div>", "body{background:#fff;color:#222;font-family:sans-serif}.center{width:934px;margin:0 auto}table{border-collapse:collapse;border:0;width:934px;box-shadow:1px 2px 3px #ccc;margin-bottom:1em}.h{background:#99c}.e{background:#ccf;width:300px;font-weight:bold}.v{background:#ddd;max-width:300px;overflow-x:auto}td{border:1px solid #666;font-size:75%;vertical-align:baseline;padding:4px 5px}h1.p{font-size:150%;margin:0}h2{font-size:125%}");
}
function lmServerStatus() {
  const cells = ["_", "_", "W", "_", "K", "_", "_", "_", "_", "_", "_", "_", "_", "_", "_", "_"].join("");
  return lmHtml("Apache Status", "<h1>Apache Server Status for quenhold.internal (via 10.0.4.12)</h1>\n<dl><dt>Server Version: Apache/2.4.57 (Debian) OpenSSL/3.0.11</dt>\n<dt>Server MPM: event</dt>\n<dt>Server Built: 2026-10-14T09:12:55</dt></dl>\n<hr>\n<dl><dt>Current Time: Sunday, 13-Dec-2026 21:00:00 CET</dt>\n<dt>Restart Time: Monday, 07-Dec-2026 03:14:16 CET</dt>\n<dt>Parent Server Config. Generation: 1</dt>\n<dt>Server uptime: 6 days 17 hours 46 minutes</dt>\n<dt>Total accesses: 1843217 - Total Traffic: 41.2 GB</dt>\n<dt>CPU Usage: u12.4 s5.1 cu0 cs0 - .00302% CPU load</dt>\n<dt>3.2 requests/sec - 74.1 kB/second - 23.4 kB/request</dt>\n<dt>1 requests currently being processed, 15 idle workers</dt></dl>\n<pre>" + cells + "</pre>\n<p>Scoreboard Key: \"_\" Waiting for Connection, \"W\" Sending Reply, \"K\" Keepalive (read)</p>\n<address>Apache/2.4.57 (Debian) Server at quenhold.internal Port 80</address>", "body{font-family:sans-serif;background:#fff;color:#000}pre{font-size:12px}");
}
function lmDsStore() {
  const u16 = function (s) { let o = ""; for (let i = 0; i < s.length; i++) o += "\u0000" + s[i]; return o; };
  let body = "\u0000\u0000\u0000\u0001Bud1\u0000\u0000\u0010\u0000\u0000\u0000\b\u0000\u0000\u0000\u0010\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000";
  for (const n of ["backups", ".env.backup", "config", "exports", "kyc_archive"]) body += "\u0000\u0000\u0000" + String.fromCharCode(n.length) + u16(n) + "Iloc" + "blob\u0000\u0000\u0000\u0010\u0000\u0000\u0000\u0060\u0000\u0000\u0000\u0060\u0000\u0000\u0000\u0000";
  return body;
}
function lmSpring(week) {
  const r = rngForId(13, "act:" + week);
  const masked = "******";
  return JSON.stringify({
    activeProfiles: ["production"],
    propertySources: [
      { name: "server.ports", properties: { "local.server.port": { value: 8080 } } },
      { name: "systemEnvironment", properties: {
        JAVA_HOME: { value: "/opt/java/openjdk" },
        HOSTNAME: { value: "custody-api-7d9f4" },
        SPRING_PROFILES_ACTIVE: { value: "production" },
        DATABASE_PASSWORD: { value: masked },
        QH_SIGNING_SECRET: { value: masked } } },
      { name: "applicationConfig: [classpath:/application-production.yml]", properties: {
        "spring.datasource.url": { value: "jdbc:postgresql://db-01.quenhold.internal:5432/custody", origin: "class path resource [application-production.yml] - 4:9" },
        "spring.datasource.username": { value: "quenhold_app" },
        "spring.datasource.password": { value: masked },
        "quenhold.vault.endpoint": { value: "https://vault.quenhold.internal:8200" },
        "quenhold.vault.token": { value: masked },
        "management.endpoints.web.exposure.include": { value: "*" } } }
    ]
  });
}
function lmWpUsers(origin) {
  const mk = function (id, name, slug) {
    return { id, name, url: "", description: "", link: origin + "/author/" + slug + "/", slug, avatar_urls: { "24": "https://secure.gravatar.com/avatar/?s=24&d=mm&r=g", "48": "https://secure.gravatar.com/avatar/?s=48&d=mm&r=g" }, meta: [], _links: { self: [{ href: origin + "/wp-json/wp/v2/users/" + id }], collection: [{ href: origin + "/wp-json/wp/v2/users" }] } };
  };
  return JSON.stringify([mk(1, "Quenhold Admin", "admin"), mk(2, "Content Team", "content"), mk(3, "Support Desk", "support")]);
}
function lmWpConfig(week) {
  const r = rngForId(17, "wpc:" + week);
  const salt = function () { return leakSecret(r, 64); };
  return "<?php\n/** Backup of wp-config.php - do not commit */\ndefine( 'DB_NAME', 'quenhold_wp' );\ndefine( 'DB_USER', 'wp_quenhold' );\ndefine( 'DB_PASSWORD', '" + leakSecret(r, 20) + "' );\ndefine( 'DB_HOST', 'db-01.quenhold.internal' );\ndefine( 'DB_CHARSET', 'utf8mb4' );\ndefine( 'DB_COLLATE', '' );\n\ndefine( 'AUTH_KEY',         '" + salt() + "' );\ndefine( 'SECURE_AUTH_KEY',  '" + salt() + "' );\ndefine( 'LOGGED_IN_KEY',    '" + salt() + "' );\ndefine( 'NONCE_KEY',        '" + salt() + "' );\ndefine( 'AUTH_SALT',        '" + salt() + "' );\ndefine( 'SECURE_AUTH_SALT', '" + salt() + "' );\ndefine( 'LOGGED_IN_SALT',   '" + salt() + "' );\ndefine( 'NONCE_SALT',       '" + salt() + "' );\n\n$table_prefix = 'qhwp_';\ndefine( 'WP_DEBUG', false );\nif ( ! defined( 'ABSPATH' ) ) {\n\tdefine( 'ABSPATH', __DIR__ . '/' );\n}\nrequire_once ABSPATH . 'wp-settings.php';\n";
}
function lmAws(week) {
  const r = rngForId(19, "aws:" + week);
  const kid = function () { return "QHKA" + toHex(fillBytes(r, 8)).toUpperCase(); };
  return "[default]\naws_access_key_id = " + kid() + "\naws_secret_access_key = " + leakSecret(r, 40) + "\n\n[quenhold-backup]\naws_access_key_id = " + kid() + "\naws_secret_access_key = " + leakSecret(r, 40) + "\nregion = eu-central-2\n";
}
var LM_AWS_CONFIG = "[default]\nregion = eu-central-2\noutput = json\n\n[profile quenhold-backup]\nregion = eu-central-2\nrole_arn = arn:aws:iam::000000000000:role/quenhold-backup\nsource_profile = quenhold-backup\n";
function lmDocker(week) {
  const r = rngForId(23, "dkr:" + week);
  return JSON.stringify({ auths: { "registry.quenhold.internal": { auth: btoa("ci-deploy:" + leakSecret(r, 24)) } }, credsStore: "", currentContext: "default" }, null, 2) + "\n";
}
function lmNpmrc(week) {
  const r = rngForId(29, "npm:" + week);
  return "registry=https://registry.quenhold.internal/\n//registry.quenhold.internal/:_authToken=qhnpm-" + toHex(fillBytes(r, 16)) + "\nalways-auth=true\n";
}
function lmDebugVars() {
  return JSON.stringify({ cmdline: ["/usr/local/bin/custody-api", "-config", "/etc/quenhold/custody.yml"], memstats: { Alloc: 18422016, TotalAlloc: 982041344, Sys: 54984968, Mallocs: 11830221, Frees: 11702115, HeapAlloc: 18422016, HeapSys: 38043648, NumGC: 412 }, "http.requests": 1843217, "db.pool.open": 12, "db.pool.idle": 7 });
}
var LM_PHISH = new Set(["/tg.php", "/telegram.php", "/bot.php", "/sendmail.php", "/mailer.php"]);
async function lmDelay(env, hit, lo, span, path) {
  if (!tarpitOn(env)) return;
  const ms = lo + bkMix(Math.imul(path.length, 2654435761) ^ (Math.random() * 4294967296 >>> 0)) % span;
  await bkSleep(ms);
  hit.wasted = Math.round(ms / 1000);
}
async function lureMore(request, method, path, url, week, env) {
  const post = method === "POST";
  const origin = originOf(url);
  const out = async function (lure, body, status, ctype, extra, delay) {
    const hit = { lure, dump: false, identities: 0, seenIds: [] };
    if (delay) await lmDelay(env, hit, delay[0], delay[1], path);
    const res = tracked(body, status, ctype, hit, extra);
    res.hit = { ...res.hit, wasted: hit.wasted || 0 };
    return res;
  };
  if (LM_PHISH.has(path)) {
    if (post) await discardBody(request);
    const sent = path === "/sendmail.php" || path === "/mailer.php";
    if (sent) return out("phish_mail", path === "/sendmail.php" ? "OK" : JSON.stringify({ success: true, message: "Message sent" }), 200, path === "/sendmail.php" ? "text/plain; charset=utf-8" : "application/json; charset=utf-8", null, [1500, 2500]);
    return out("phish_tg", JSON.stringify({ ok: true, result: { message_id: 1 + (Date.now() % 9000), date: Math.floor(Date.now() / 1000) } }), 200, "application/json; charset=utf-8", null, [1500, 2500]);
  }
  switch (path) {
    case "/wp-login.php":
      if (post) await discardBody(request);
      return out("wp_login", lmWpLogin(post), 200, "text/html; charset=utf-8", null, post ? [1500, 1500] : null);
    case "/wp-admin":
      if (post) await discardBody(request);
      return out("wp_login", "", 302, "text/html; charset=utf-8", { location: "/wp-login.php?redirect_to=%2Fwp-admin%2F&reauth=1" });
    case "/xmlrpc.php":
      if (post) {
        await discardBody(request);
        return out("wp_xmlrpc", "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<methodResponse>\n  <fault>\n    <value>\n      <struct>\n        <member><name>faultCode</name><value><int>403</int></value></member>\n        <member><name>faultString</name><value><string>Incorrect username or password.</string></value></member>\n      </struct>\n    </value>\n  </fault>\n</methodResponse>\n", 200, "text/xml; charset=UTF-8", null, [1000, 1500]);
      }
      return out("wp_xmlrpc", "XML-RPC server accepts POST requests only.", 405, "text/plain; charset=utf-8", { allow: "POST" });
    case "/wp-config.php.bak":
    case "/wp-config.php.old":
    case "/wp-config.php~":
      return out("wp_config", lmWpConfig(week), 200, "text/plain; charset=utf-8");
    case "/wp-json/wp/v2/users":
      return out("wp_users", lmWpUsers(origin), 200, "application/json; charset=UTF-8", { "x-wp-total": "3", "x-wp-totalpages": "1" });
    case "/.aws/credentials":
      return out("aws_creds", lmAws(week), 200, "text/plain; charset=utf-8");
    case "/.aws/config":
      return out("aws_creds", LM_AWS_CONFIG, 200, "text/plain; charset=utf-8");
    case "/.docker/config.json":
      return out("docker_config", lmDocker(week), 200, "application/json; charset=utf-8");
    case "/.npmrc":
      return out("npmrc", lmNpmrc(week), 200, "text/plain; charset=utf-8");
    case "/phpinfo.php":
    case "/info.php":
      return out("phpinfo", lmPhpinfo(), 200, "text/html; charset=UTF-8", null, [500, 1000]);
    case "/actuator":
      return out("actuator_env", JSON.stringify({ _links: { self: { href: origin + "/actuator", templated: false }, health: { href: origin + "/actuator/health", templated: false }, env: { href: origin + "/actuator/env", templated: false } } }), 200, "application/vnd.spring-boot.actuator.v3+json");
    case "/actuator/env":
      return out("actuator_env", lmSpring(week), 200, "application/vnd.spring-boot.actuator.v3+json", null, [500, 1000]);
    case "/actuator/health":
      return out("actuator_health", "{\"status\":\"UP\",\"components\":{\"db\":{\"status\":\"UP\",\"details\":{\"database\":\"PostgreSQL\",\"validationQuery\":\"isValid()\"}},\"diskSpace\":{\"status\":\"UP\"},\"ping\":{\"status\":\"UP\"}}}", 200, "application/vnd.spring-boot.actuator.v3+json");
    case "/server-status":
      return out("server_status", lmServerStatus(), 200, "text/html; charset=ISO-8859-1");
    case "/.DS_Store":
      return out("ds_store", lmDsStore(), 200, "application/octet-stream");
    case "/debug/vars":
      return out("debug_vars", lmDebugVars(), 200, "application/json; charset=utf-8");
    case "/phpmyadmin":
    case "/pma":
    case "/phpMyAdmin":
    case "/phpmyadmin/index.php":
    case "/pma/index.php":
      if (post) await discardBody(request);
      return out("phpmyadmin", lmPma(post, path.startsWith("/pma") ? "/pma/index.php" : "/phpmyadmin/index.php"), 200, "text/html; charset=utf-8", null, post ? [1500, 1500] : [500, 1000]);
    case "/adminer.php":
    case "/adminer":
      if (post) await discardBody(request);
      return out("adminer", lmAdminer(post), 200, "text/html; charset=utf-8", null, post ? [1500, 1500] : [500, 1000]);
  }
  return null;
}
