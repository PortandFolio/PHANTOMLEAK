// "Qui / quoi" context: anonymized network operator (ASN org) + sanitized requested path.
// Applied by patch_v3.mjs. Never reads or stores IP headers.

export const UA_AND_CONTEXT = String.raw`var RULES = [
  [/urlscan/i, "urlscan"],
  [/censys/i, "Censys"],
  [/shodan/i, "Shodan"],
  [/internetmeasurement|l9scan|l9explore/i, "LeakIX"],
  [/paloaltonetworks|cortex/i, "Palo Alto scanner"],
  [/binaryedge/i, "BinaryEdge"],
  [/onyphe/i, "ONYPHE"],
  [/netcraft/i, "Netcraft"],
  [/nuclei/i, "Nuclei"],
  [/sqlmap/i, "sqlmap"],
  [/nikto/i, "Nikto"],
  [/masscan/i, "Masscan"],
  [/nmap/i, "Nmap"],
  [/zgrab/i, "zgrab"],
  [/wpscan/i, "WPScan"],
  [/dirsearch/i, "dirsearch"],
  [/dirbuster/i, "DirBuster"],
  [/gobuster/i, "gobuster"],
  [/\bffuf|fuzz faster u fool/i, "ffuf"],
  [/feroxbuster/i, "feroxbuster"],
  [/burp/i, "Burp"],
  [/acunetix/i, "Acunetix"],
  [/nessus/i, "Nessus"],
  [/openvas|greenbone/i, "OpenVAS"],
  [/qualys/i, "Qualys"],
  [/playwright/i, "Playwright"],
  [/puppeteer/i, "Puppeteer"],
  [/headlesschrome/i, "HeadlessChrome"],
  [/phantomjs/i, "PhantomJS"],
  [/gptbot/i, "GPTBot"],
  [/oai-searchbot|chatgpt-user/i, "OpenAI bot"],
  [/claudebot|claude-web|anthropic/i, "ClaudeBot"],
  [/bytespider/i, "Bytespider"],
  [/googlebot|google-inspectiontool|apis-google/i, "Googlebot"],
  [/bingbot|bingpreview|msnbot/i, "Bingbot"],
  [/yandex/i, "YandexBot"],
  [/baiduspider/i, "Baiduspider"],
  [/petalbot/i, "PetalBot"],
  [/duckduckbot/i, "DuckDuckBot"],
  [/applebot/i, "Applebot"],
  [/facebookexternalhit|meta-externalagent/i, "Meta crawler"],
  [/twitterbot/i, "Twitterbot"],
  [/semrush/i, "SemrushBot"],
  [/ahrefs/i, "AhrefsBot"],
  [/mj12bot/i, "MJ12bot"],
  [/dotbot/i, "DotBot"],
  [/dataforseo/i, "DataForSeoBot"],
  [/python-requests/i, "python-requests"],
  [/python-httpx|\bhttpx\//i, "httpx"],
  [/aiohttp/i, "aiohttp"],
  [/python-urllib|\bpython\//i, "Python"],
  [/go-http-client/i, "Go-http-client"],
  [/\bcurl\//i, "curl"],
  [/\bwget\//i, "wget"],
  [/libwww/i, "libwww"],
  [/okhttp/i, "okhttp"],
  [/scrapy/i, "Scrapy"],
  [/node-fetch|undici|axios/i, "Node HTTP client"],
  [/java\//i, "Java"],
  [/apache-httpclient/i, "Apache-HttpClient"],
  [/edg\//i, "Edge"],
  [/chrome\//i, "Chrome"],
  [/firefox\//i, "Firefox"],
  [/safari\//i, "Safari"]
];
function uaFamily(header) {
  const s = (header ?? "").slice(0, 300);
  for (const [re, name] of RULES) {
    if (re.test(s)) return name;
  }
  if (!s) return "inconnu";
  const cleaned = s.replace(/[^a-zA-Z0-9 ._\-/]/g, "").slice(0, 32).trim();
  return cleaned || "autre";
}
__name(uaFamily, "uaFamily");
function operatorOf(request) {
  const cf = request.cf;
  if (!cf) return "Unknown";
  let org = typeof cf.asOrganization === "string" ? cf.asOrganization : "";
  org = org.replace(/[\u0000-\u001f\u007f-\u009f]/g, " ").replace(/[<>"'\x60]/g, "").replace(/\s+/g, " ").trim();
  const asn = Number(cf.asn);
  const hasAsn = Number.isInteger(asn) && asn > 0 && asn < 4294967296;
  if (!org) return hasAsn ? "AS" + asn : "Unknown";
  const suffix = hasAsn ? " (AS" + asn + ")" : "";
  if (suffix && org.length + suffix.length <= 48) return org + suffix;
  return org.length > 48 ? org.slice(0, 47).trimEnd() + "\u2026" : org;
}
__name(operatorOf, "operatorOf");
function cleanPath(raw) {
  let p = typeof raw === "string" ? raw : "";
  const cut = p.search(/[?#]/);
  if (cut >= 0) p = p.slice(0, cut);
  p = p.replace(/[\u0000-\u001f\u007f-\u009f]/g, "").replace(/\s+/g, " ").trim();
  if (!p) return "/";
  if (!p.startsWith("/")) p = "/" + p;
  return p.length > 64 ? p.slice(0, 63) + "\u2026" : p;
}
__name(cleanPath, "cleanPath");
function pathOf(request) {
  try {
    return cleanPath(new URL(request.url).pathname);
  } catch {
    return "/";
  }
}
__name(pathOf, "pathOf");
function storedText(value, max) {
  if (typeof value !== "string") return null;
  const s = value.replace(/[\u0000-\u001f\u007f-\u009f]/g, "").trim();
  return s ? s.slice(0, max) : null;
}
__name(storedText, "storedText");
function topOperators(rows) {
  const counts = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const name = storedText(row.asn_org, 48);
    if (!name) continue;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).slice(0, 8);
}
__name(topOperators, "topOperators");
`;
export const FEED_FN = String.raw`function feedItem(row, t) {
  const extra = row.identities ? " \u00B7 " + esc(row.identitiesLabel) + " " + esc(t.profilesWord) : "";
  const path = row.path ? '<code class="feed-path">' + esc(row.path) + "</code>" : "";
  const op = row.asn_org ? '<span class="feed-op">' + esc(row.asn_org) + "</span>" : "";
  return '<li><span class="feed-time">' + esc(row.timeLabel) + '</span><span class="feed-what">' + esc(row.lureLabel) + path + extra + '</span><span class="feed-who">' + esc(row.countryLabel) + " \u00B7 " + esc(row.ua) + op + "</span></li>";
}
`;

export const WHO_CSS = [
  ".feed li { display:grid; grid-template-columns:minmax(0,150px) minmax(0,1.4fr) minmax(0,1fr); gap:4px 16px; align-items:baseline; }",
  ".feed-time { color:var(--dim); white-space:nowrap; }",
  ".feed-what, .feed-who { min-width:0; overflow-wrap:anywhere; word-break:break-word; }",
  ".feed-what { color:var(--ink); }",
  ".feed-path { display:inline-block; max-width:100%; margin-left:8px; padding:1px 7px; background:var(--soft); border:1px solid var(--line); border-radius:6px; font-family:ui-monospace,monospace; font-size:12px; color:var(--accent); overflow-wrap:anywhere; word-break:break-all; vertical-align:baseline; }",
  ".feed-op { display:inline-block; max-width:100%; margin-left:8px; padding:1px 7px; background:var(--tint); border:1px solid var(--tint2); border-radius:6px; color:var(--accent); font-size:12px; overflow-wrap:anywhere; }",
  ".ops { margin-top:14px; } .ops-title { margin:0 0 6px; font-size:13px; color:var(--dim); font-family:ui-monospace,monospace; letter-spacing:.06em; text-transform:uppercase; }",
  ".ops .uas li span:first-child { overflow-wrap:anywhere; min-width:0; }",
  "@media (max-width:720px) { .feed li { grid-template-columns:minmax(0,1fr); gap:2px; padding:10px 0; } .feed-path, .feed-op { margin-left:6px; } }",
  ""
].join("\n");
