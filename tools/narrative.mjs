export const FR_NARR = {
  whyEyebrow: "Pourquoi ?",
  whyTitle: "Le pourquoi du comment, et le but",
  whyQ1: "Le problème",
  whyA1: "Quand une base de données est volée, elle ne reste pas entre les mains d'une seule personne. Des robots automatiques ratissent le web à la recherche de bases exposées ou mal protégées, les téléchargent, puis les revendent ou les échangent sur des marchés de données volées et chez des courtiers de données. Ce commerce ne tient que si les données sont propres, cohérentes et dignes de confiance.",
  whyQ2: "L'idée",
  whyA2: "PhantomLeak tend un piège : un site fictif, Quenhold, laisse volontairement des portes entrouvertes. Chaque robot qui s'y engouffre emporte des milliers de fiches parfaitement réalistes, mais 100 % inventées. Jusqu'à 600 000 000 d'identités sont générées à la volée, et 80 % d'entre elles changent chaque semaine, pour qu'un même robot qui repasse reparte avec un lot différent.",
  whyQ3: "Le but",
  whyA3: "Noyer les bases illicites sous du bruit sans valeur, rendre le tri, la vérification et la déduplication coûteux en temps et en argent, et faire baisser la confiance dans les données volées. Le tout gratuitement, à 0 CHF sur les offres gratuites de Cloudflare, et sans jamais nuire à une personne réelle : aucun faux e-mail n'atteint une vraie boîte, aucun faux IBAN ne correspond à un vrai compte.",
  whySteps: [
    ["1", "Un bot découvre le leurre", "Il tombe sur le site de la société fictive Quenhold et repère une porte laissée ouverte exprès."],
    ["2", "Il emporte des fausses données", "Il télécharge dumps, exports et fiches d'API : des identités synthétiques réalistes, mais sans aucune valeur."],
    ["3", "Le tri devient coûteux", "Les fausses fiches se mélangent aux vraies fuites, changent chaque semaine et ne portent aucun marqueur facile à filtrer."],
    ["4", "La confiance s'érode", "Plus un acheteur tombe sur des données douteuses, moins les bases volées valent cher."]
  ],
  trapEyebrow: "Leurres",
  trapTitle: "Les « failles » laissées ouvertes exprès (et leur but)",
  trapIntro: "Sur le site leurre Quenhold, certaines portes semblent mal fermées. Elles sont volontairement exposées pour attirer les robots et les scanners automatiques. Voici ce que cherchent les bots et ce que chaque piège leur sert.",
  colLook: "Ce que cherchent les bots",
  colGive: "Ce que le piège leur sert",
  traps: [
    {
      name: "Fichiers de configuration exposés",
      paths: "/.env · /.git/config · /config.json · /debug/config",
      look: "Des clés d'API, des mots de passe de base de données et des accès serveur oubliés par un développeur.",
      give: "Il attire les scanners de secrets. Les « secrets » qu'il y trouve sont factices et sans valeur, et le piège le guide vers les faux exports."
    },
    {
      name: "Sauvegardes publiques",
      paths: "/backups/ · quenhold_kyc_<semaine>.sql · custody_export_<semaine>.csv · vault_balances_<semaine>.jsonl",
      look: "Des dumps SQL, CSV ou JSONL laissés sans protection sur un serveur.",
      give: "Il injecte en masse des milliers de fausses identités. Les noms de fichiers portent la semaine (par exemple 2026-W50) et chaque semaine sert une nouvelle tranche."
    },
    {
      name: "API sans authentification (énumération d'identifiants)",
      paths: "/api/v1/users · /api/v1/users/:id · /api/v1/wallets · /api/v1/export",
      look: "Une API mal protégée qui permet de parcourir tous les clients, de 1 à 600 000 000.",
      give: "Il piège les scrapers d'API. Une même fiche reste identique pendant la semaine : si un bot croise un dump avec l'API, les profils concordent et paraissent authentiques."
    },
    {
      name: "Portails et pistes de reconnaissance",
      paths: "/admin · /login · /wp-login.php · /phpmyadmin · robots.txt · sitemap.xml",
      look: "Des panneaux d'administration, des pages de connexion et des chemins « interdits » listés dans robots.txt, que les robots lisent en premier.",
      give: "Il sert de balise d'appât : il capte les crawlers dès leur arrivée et les oriente vers les faux exports. Les formulaires de connexion refusent toujours l'accès et jettent ce qui est saisi."
    }
  ],
  safeTitle: "Zéro vraie faille",
  safeBody: "Tout est 100 % simulé, en lecture seule et limité en taille (quelques dizaines à 200 lignes par requête). Le site tourne isolé sur Cloudflare Workers, sans serveur ni système de fichiers réels, et ne contient aucune donnée d'utilisateur réel, aucun vrai e-mail et aucun vrai compte bancaire. Rien ici ne permet d'attaquer qui que ce soit : ce sont des leurres, pas des vulnérabilités."
};

export const EN_NARR = {
  whyEyebrow: "Why?",
  whyTitle: "The why, the how, and the goal",
  whyQ1: "The problem",
  whyA1: "When a database is stolen, it does not stay with one person. Automated bots crawl the web for exposed or poorly protected databases, download them, and resell or trade them on stolen-data markets and through data brokers. That business only works if the data is clean, consistent and trustworthy.",
  whyQ2: "The idea",
  whyA2: "PhantomLeak sets a trap: a fictional site, Quenhold, deliberately leaves some doors ajar. Every bot that walks in leaves with thousands of perfectly realistic but 100% invented records. Up to 600,000,000 identities are generated on the fly, and 80% of them change every week, so a bot that comes back leaves with a different batch.",
  whyQ3: "The goal",
  whyA3: "Flood illicit databases with worthless noise, make sorting, verification and deduplication costly in time and money, and erode trust in stolen data. All for free, at 0 CHF on Cloudflare's free plans, and without ever harming a real person: no fake email reaches a real inbox, and no fake IBAN matches a real account.",
  whySteps: [
    ["1", "A bot finds the lure", "It lands on the fictional company Quenhold and spots a door that was left open on purpose."],
    ["2", "It carries off fake data", "It downloads dumps, exports and API records: realistic synthetic identities with no value at all."],
    ["3", "Sorting becomes costly", "The fake records mix with real leaks, change every week, and carry no marker that is easy to filter out."],
    ["4", "Trust erodes", "The more often a buyer hits dubious data, the less stolen databases are worth."]
  ],
  trapEyebrow: "Decoys",
  trapTitle: "Intentional decoy \"vulnerabilities\" (and why)",
  trapIntro: "On the Quenhold decoy site, some doors look badly locked. They are exposed on purpose to attract bots and automated scanners. Here is what the bots look for and what each trap serves them.",
  colLook: "What bots look for",
  colGive: "What the trap serves them",
  traps: [
    {
      name: "Exposed configuration files",
      paths: "/.env · /.git/config · /config.json · /debug/config",
      look: "API keys, database passwords and server access that a developer forgot.",
      give: "It attracts secret scanners. The \"secrets\" it serves are fake and worthless, and the trap guides the scanner toward the fake exports."
    },
    {
      name: "Public backups",
      paths: "/backups/ · quenhold_kyc_<week>.sql · custody_export_<week>.csv · vault_balances_<week>.jsonl",
      look: "SQL, CSV or JSONL dumps left unprotected on a server.",
      give: "It injects thousands of fake identities in bulk. File names carry the week (for example 2026-W50) and each week serves a fresh slice."
    },
    {
      name: "Unauthenticated API (ID enumeration)",
      paths: "/api/v1/users · /api/v1/users/:id · /api/v1/wallets · /api/v1/export",
      look: "A poorly protected API that lets anyone walk through every customer, from 1 to 600,000,000.",
      give: "It traps API scrapers. A given record stays identical within the week, so if a bot cross-checks a dump against the API, the profiles match and look genuine."
    },
    {
      name: "Portals and reconnaissance trails",
      paths: "/admin · /login · /wp-login.php · /phpmyadmin · robots.txt · sitemap.xml",
      look: "Admin panels, sign-in pages and \"forbidden\" paths listed in robots.txt, which bots read first.",
      give: "It acts as a bait beacon: it catches crawlers as soon as they arrive and steers them toward the fake exports. The login forms always deny access and discard whatever is typed."
    }
  ],
  safeTitle: "Zero real vulnerabilities",
  safeBody: "Everything is 100% simulated, read-only and size-bounded (a few dozen to 200 rows per request). The site runs isolated on Cloudflare Workers, with no real server or file system, and contains no real user data, no real email addresses and no real bank accounts. Nothing here can be used to attack anyone: these are decoys, not vulnerabilities."
};

export const NARR_FN = [
"function narrativeSection(t) {",
"  const cards = t.whySteps.map(function (s) {",
"    return '<li class=\"why-step\"><span class=\"why-num\">' + esc(s[0]) + '</span><strong>' + esc(s[1]) + '</strong><p>' + esc(s[2]) + '</p></li>';",
"  }).join('');",
"  const traps = t.traps.map(function (x) {",
"    return '<article class=\"trap\"><h3>' + esc(x.name) + '</h3><p class=\"paths\">' + esc(x.paths) + '</p><dl><dt>' + esc(t.colLook) + '</dt><dd>' + esc(x.look) + '</dd><dt>' + esc(t.colGive) + '</dt><dd>' + esc(x.give) + '</dd></dl></article>';",
"  }).join('');",
"  return '<section class=\"why\" id=\"pourquoi\">\\n' +",
"    '    <p class=\"eyebrow\">' + esc(t.whyEyebrow) + '</p>\\n' +",
"    '    <h2>' + esc(t.whyTitle) + '</h2>\\n' +",
"    '    <div class=\"why-grid\">\\n' +",
"    '      <article><h3>' + esc(t.whyQ1) + '</h3><p>' + esc(t.whyA1) + '</p></article>\\n' +",
"    '      <article><h3>' + esc(t.whyQ2) + '</h3><p>' + esc(t.whyA2) + '</p></article>\\n' +",
"    '      <article><h3>' + esc(t.whyQ3) + '</h3><p>' + esc(t.whyA3) + '</p></article>\\n' +",
"    '    </div>\\n' +",
"    '    <ol class=\"why-steps\">' + cards + '</ol>\\n' +",
"    '  </section>\\n' +",
"    '  <section class=\"traps\" id=\"failles\">\\n' +",
"    '    <p class=\"eyebrow\">' + esc(t.trapEyebrow) + '</p>\\n' +",
"    '    <h2>' + esc(t.trapTitle) + '</h2>\\n' +",
"    '    <p>' + esc(t.trapIntro) + '</p>\\n' +",
"    '    <div class=\"trap-grid\">' + traps + '</div>\\n' +",
"    '    <aside class=\"safe\" role=\"note\"><strong>' + esc(t.safeTitle) + '</strong><p>' + esc(t.safeBody) + '</p></aside>\\n' +",
"    '  </section>';",
"}",
""].join("\n");

export const NARR_CSS = [
".why-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:18px; margin:18px 0; }",
".why-grid article, .trap { background:var(--bg2); border:1px solid var(--line); padding:16px 18px; }",
".why h3, .trap h3 { font-weight:500; font-size:1.2rem; margin:0 0 6px; color:var(--acid); }",
".why-grid p, .trap dd { color:var(--muted); margin:0; }",
".why-steps { list-style:none; display:grid; grid-template-columns:repeat(4,1fr); gap:14px; padding:0; margin:18px 0 0; }",
".why-step { border-top:2px solid var(--acid); padding-top:10px; }",
".why-step .why-num { display:block; font-family:ui-monospace,monospace; color:var(--dim); font-size:12px; }",
".why-step strong { display:block; margin:2px 0 4px; }",
".why-step p { color:var(--muted); margin:0; font-size:.95rem; }",
".trap-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:18px; margin:18px 0; }",
".trap .paths { font-family:ui-monospace,monospace; font-size:12px; color:var(--ink); overflow-wrap:anywhere; margin:0 0 10px; }",
".trap dl { margin:0; }",
".trap dt { font-family:ui-monospace,monospace; font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:var(--dim); margin-top:8px; }",
".safe { border:1px solid var(--acid); padding:16px 18px; margin-top:8px; }",
".safe strong { color:var(--acid); display:block; margin-bottom:6px; font-size:1.15rem; }",
".safe p { color:var(--muted); margin:0; }",
"@media (max-width:860px) { .why-grid, .trap-grid, .why-steps { grid-template-columns:1fr; } }",
""].join("\n");
