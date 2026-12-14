// patch_v8: extra lure paths (WordPress, cloud secrets, debug pages, phishing-kit drops, admin decoys)
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const T = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "") + "/";
let src = fs.readFileSync(T + "worker/index.js", "utf8");
function swap(from, to) {
  const n = src.split(from).length - 1;
  if (n !== 1) throw new Error("swap marker count " + n + ": " + from);
  src = src.split(from).join(to);
}
const lures = fs.readFileSync(T + "tools/s_lures_more.js", "utf8");
swap("// src/handlers.ts", lures + "\n// src/handlers.ts");
swap('  if (path === "/login") return gate(request, method, "login"', '  { const more = await lureMore(request, method, path, url, week, env); if (more) return more; }\n  if (path === "/login") return gate(request, method, "login"');
const LM_FR = { wp_xmlrpc: "XML-RPC WordPress", wp_config: "wp-config.php.bak", wp_users: "API utilisateurs WordPress", aws_creds: "Identifiants AWS", docker_config: "Configuration Docker", npmrc: ".npmrc", phpinfo: "phpinfo()", actuator_env: "Actuator /env", actuator_health: "Actuator /health", server_status: "server-status", ds_store: ".DS_Store", debug_vars: "debug/vars", phish_tg: "Kit Telegram", phish_mail: "Kit d\u2019envoi de mail", adminer: "Adminer" };
const LM_EN = { wp_xmlrpc: "WordPress XML-RPC", wp_config: "wp-config.php.bak", wp_users: "WordPress users API", aws_creds: "AWS credentials", docker_config: "Docker config", npmrc: ".npmrc", phpinfo: "phpinfo()", actuator_env: "Actuator /env", actuator_health: "Actuator /health", server_status: "server-status", ds_store: ".DS_Store", debug_vars: "debug/vars", phish_tg: "Telegram kit", phish_mail: "Mail-sender kit", adminer: "Adminer" };
const lines = (o) => Object.keys(o).map((k) => "    " + k + ": " + JSON.stringify(o[k]) + ",\n").join("");
swap('    probe: "Sonde"', lines(LM_FR) + '    probe: "Sonde"');
swap('    probe: "Probe"', lines(LM_EN) + '    probe: "Probe"');
fs.writeFileSync(T + "worker/index.js", src);
console.log("v8 written", src.length);
