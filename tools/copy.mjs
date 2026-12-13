export const PROMPT_FR = String.raw`Construis un pot de miel web 100 % gratuit pour Cloudflare Workers et Cloudflare D1 (plans gratuits uniquement, 0 CHF), dans l'esprit des grands projets d'identités synthétiques. Le but est défensif et artistique : servir 600 000 000 de fausses fiches fintech/crypto, 100 % synthétiques, pour que les bases volées perdent toute valeur sur le marché noir. N'attaque personne. N'écris aucune vulnérabilité réelle. Aucune donnée réelle, aucune personne réelle.

Marque
- Invente une marque fictive originale de conservation d'actifs numériques pour le site vitrine. Vérifie qu'elle n'existe pas. N'imite aucune entreprise, aucun régulateur, aucun produit réel.
- Le tableau de bord public a une autre marque. N'écris pas son nom sur le site vitrine.
- Le site vitrine est en anglais. Le tableau de bord est bilingue FR/EN (bascule FR | EN, ?lang=, mémorisée dans localStorage), sombre, public, en lecture seule, avec balises Open Graph et un bouton « Partager / Copier le lien ».
- Pied de page honnête : le site est une fiction, ne fournit aucun service financier, ne détient aucun actif, et ne demande jamais de phrase mnémonique, de clé privée ou de paiement.

Moteur anti-filtrage (600 000 000 d'identités, rotation hybride)
- TypeScript pur, Wrangler, Vitest. Aucune bibliothèque crypto lourde. PRNG déterministe SplitMix64 puis xoshiro128**, amorcé par (id, époque).
- Les ids vont de 1 à 600_000_000. Rien n'est stocké en masse : on recalcule chaque fiche à la volée.
- Rotation hybride : environ 20 % des ids (id % 5 === 0) s'ancrent sur l'époque MENSUELLE UTC (cohérence entre endpoints) ; les ~80 % restants changent chaque LUNDI à 00:00 UTC avec la clé de semaine ISO (par exemple 2026-W50). Le même couple (id, semaine) redonne toujours exactement la même fiche, sur l'API, les dumps et l'inspecteur.
- Noms d'exports datés de la semaine, dans Content-Disposition et dans les liens de l'index des sauvegardes : quenhold_kyc_2026-W50.sql, custody_export_2026-W50.csv, vault_balances_2026-W50.jsonl. Les tranches et décalages par défaut des dumps varient selon la semaine et l'endpoint, pour que chaque semaine ressemble à une nouvelle fuite.
- Formats neutres et réalistes : aucun marqueur filtrable par une ligne de regex. Ni préfixe d'algorithme inventé, ni suffixe « syn » ou « fake », ni IBAN en ZZ, ni domaine example.com ou .invalid.
- Imperfections réalistes : environ 10 % de champs optionnels vides (null) de façon déterministe (téléphone, IBAN, 4 derniers chiffres de carte, ville, clé d'API), dates de création étalées jusqu'à la semaine en cours, formats de téléphone variés (tirets, espaces, compact), exports variés (pg_dump SQL, CSV, JSONL, .env).
- Chaque fiche : nom, identifiant, e-mail, téléphone, pays, ville, palier KYC, soldes, adresses de portefeuille, IBAN, 4 derniers chiffres de carte (jamais un PAN complet), empreinte de mot de passe, clé d'API, date, quelques mouvements.

Sécurité non négociable (zéro dégât collatéral)
- E-mails uniquement sur un large éventail (24 ou plus) de sous-domaines d'entreprise/fintech fictifs sans MX que personne ne publie : *.quenhold-xxx.workers.dev et des domaines .internal inexistants. Jamais Gmail, Outlook, Yahoo, Proton, iCloud, ni un domaine qui livre du courrier à une vraie personne. Jamais example.com ni .invalid.
- Téléphones uniquement dans des plages fictives réservées : +1-555-01xx, +44-7700-900xxx, +41-70-000-xxxx, +33-6-00-00-xxxx, avec formats variés.
- IBAN : préfixes réalistes CH, FR, DE, GB, LU, NL, ES, IT, longueur correcte du pays, mais clé de contrôle MOD-97 volontairement INVALIDE (mod97 différent de 1) : aucune banque ne l'acceptera, aucun compte réel ne peut correspondre.
- Empreintes de mot de passe : 60 caractères bcrypt ($2b$10$...) ou 64 caractères hexadécimaux SHA-256, tirés au hasard. Ne hache jamais un vrai mot de passe.
- Clés d'API : préfixes réalistes mélangés (qh_live_, cust_sk_, vault_tok_), jamais AKIA, sk_live_, ghp_, xox, AIza, ni bloc PEM.
- Adresses Bitcoin : format plausible, somme de contrôle invalide (bech32 et Base58Check). Adresse Ethereum : apparence plausible mais caractère non hexadécimal au milieu. Phrase mnémonique : 12 mots anglais d'au moins 9 lettres, hors liste BIP39. N'émets jamais de clé privée.
- Les leurres sont en lecture seule, taille bornée (32 à 200 lignes). Pas de shell, pas de proxy, pas de SSRF, pas de fichier réel.
- Le faux formulaire de connexion journalise seulement qu'une tentative a eu lieu et jette le corps de la requête. Pas d'IP brute, ni en base, ni sur le tableau de bord. Pays via request.cf, User-Agent réduit à une famille.

Leurres
- Page d'accueil crédible, robots.txt et sitemap.xml qui mentionnent /admin, /api/v1/users, /api/v1/wallets, /backups/, /.env, /debug/config et les exports datés de la semaine.
- /api/v1/users, /api/v1/wallets, /api/v1/export (plafond dur), fiche par id.
- /.env, /config.json, /.git/config, /debug/config : secrets sans marqueur évident, hôtes en .internal.
- /backups/ avec les exports datés de la semaine (SQL, CSV, JSONL), /admin, /login, /wp-login.php, /phpmyadmin, /graphql : refus d'accès.

Bouclier gratuit : 85 000 requêtes par jour
- Plafond DAILY_SOFT_LIMIT = 85000 hits UTC par jour. Au-delà, les leurres répondent un 429 léger avec Retry-After jusqu'à minuit UTC et n'écrivent plus dans D1, tandis que /dashboard, /live et /api/dashboard/stats restent en ligne avec la bannière « COFFRE DÉVALISÉ ! » et le compte à rebours. Reste sous les quotas Workers et D1 gratuits : 0 CHF.

Tableau de bord public (/dashboard et /live)
- Aucun mot de passe pour le consulter. Bascule FR | EN complète.
- Badge de la semaine de rotation ISO active (par exemple « 2026-W50 · 80 % rotation hebdo / 20 % socle mensuel ») et champ rotationWeek dans /api/dashboard/stats.
- Compteurs : attaques captées ; dumps SQL, CSV, JSONL, exports ; identités distribuées sur 600_000_000 ; volume estimé. Pays, leurres, familles de User-Agent, fil d'activité anonymisé, barre de quota.
- Inspecteur « identité fictive » (id de 1 à 600_000_000, cache: "no-store", plusieurs ids vérifiés) qui ne compte pas comme une attaque.
- Section « Rejoindre le mouvement » avec la méthode et ce prompt en FR/EN, et bouton « Copier le prompt ». Bouton « Simuler un bot » seulement si DASHBOARD_KEY correspond.
- Télémétrie agrégée dans D1 (tables counters, breakdown, activity, sketches) via ctx.waitUntil. Compteurs SQL atomiques, jamais une ligne par fiche.

Livrables
- wrangler.toml, migration D1, README en français, tests Vitest : rotation hybride (ids multiples de 5 stables entre deux semaines d'un même mois, les autres changent), IBAN tous invalides, aucun marqueur filtrable, ~10 % de null, noms d'export datés, inspecteur multi-id, bascule FR/EN, bouclier à 85 000.
- Déploie uniquement sur le plan gratuit. N'ajoute aucun service payant.`;

export const PROMPT_EN = String.raw`Build a 100% free honeypot web app for Cloudflare Workers and Cloudflare D1 (free tiers only, 0 CHF), in the spirit of large synthetic-identity art projects. The goal is defensive and artistic: serve 600,000,000 fake fintech/crypto profiles, 100% synthetic, so stolen databases lose all value on the black market. Do not attack anyone. Do not ship a real vulnerability. No real data, no real person.

Brand
- Invent an original fictional digital-asset custody brand for the lure site. Check that it is not a real company. Do not impersonate any company, regulator, or product.
- The public dashboard uses a different brand. Do not put its name on the lure site.
- The lure site is in English. The dashboard is bilingual FR/EN (FR | EN toggle, ?lang=, remembered in localStorage), dark, public, and read-only, with Open Graph tags and a "Share / copy link" button.
- Honest footer: the site is fiction, provides no financial service, holds no assets, and will never ask for a seed phrase, a private key, or a payment.

Anti-filtering engine (600,000,000 identities, hybrid rotation)
- Pure TypeScript, Wrangler, Vitest. No heavy crypto packages. Deterministic PRNG: SplitMix64 into xoshiro128**, seeded by (id, epoch).
- Ids run from 1 to 600_000_000. Nothing is stored in bulk: every profile is recomputed on the fly.
- Hybrid rotation: about 20% of ids (id % 5 === 0) anchor to the MONTHLY UTC epoch (cross-endpoint consistency); the other ~80% rotate every MONDAY at 00:00 UTC with the ISO week key (for example 2026-W50). The same (id, week) pair always returns exactly the same profile across the API, the dumps, and the inspector.
- Weekly-dated export filenames, in Content-Disposition and in the backup index links: quenhold_kyc_2026-W50.sql, custody_export_2026-W50.csv, vault_balances_2026-W50.jsonl. Default dump slices and offsets vary by ISO week and endpoint, so each week looks like a fresh leak.
- Neutral, realistic formats: nothing a one-line regex can filter. No invented algorithm prefix, no "syn" or "fake" suffix, no ZZ-country IBAN, no example.com or .invalid domain.
- Realistic imperfections: about 10% deterministic null optional fields (phone, IBAN, card last4, city, API key), creation dates spread up to the current week, varied phone formatting (dashes, spaces, compact), varied export formats (pg_dump SQL, CSV, JSONL, .env).
- Each profile: name, username, email, phone, country, city, KYC tier, balances, wallet addresses, IBAN, card last4 (never a full PAN), password hash, API key, created date, a few transactions.

Non-negotiable safety (zero collateral damage)
- Emails only on a broad pool (24 or more) of unpublished, fictional, no-MX corporate/fintech subdomains: *.quenhold-xxx.workers.dev plus non-existent .internal domains. Never Gmail, Outlook, Yahoo, Proton, iCloud, or any domain that can deliver mail to a real person. Never example.com or .invalid.
- Phones only in reserved fictitious ranges: +1-555-01xx, +44-7700-900xxx, +41-70-000-xxxx, +33-6-00-00-xxxx, with varied formatting.
- IBANs: realistic CH, FR, DE, GB, LU, NL, ES, IT prefixes and the correct country length, but an intentionally INVALID MOD-97 check (mod97 not equal to 1): no bank accepts them and no real account can match.
- Password hashes: random 60-character bcrypt ($2b$10$...) or random 64-character SHA-256 hex. Never hash a real password.
- API keys: realistic mixed prefixes (qh_live_, cust_sk_, vault_tok_), never AKIA, sk_live_, ghp_, xox, AIza, or a PEM block.
- Bitcoin addresses: plausible text, invalid checksum (bech32 and Base58Check). Ethereum address: plausible but with a non-hex character in the middle. Seed phrase: 12 English words of at least 9 letters, outside BIP39. Never emit a private key.
- Traps are read-only and size-capped (32 to 200 rows). No shell, no proxy, no SSRF, no real file disclosure.
- The fake login only logs that an attempt happened and discards the body. No raw IP in the database or on the dashboard. Country comes from request.cf, and only a User-Agent family is stored.

Traps
- A credible landing page, plus robots.txt and sitemap.xml mentioning /admin, /api/v1/users, /api/v1/wallets, /backups/, /.env, /debug/config and the weekly-dated exports.
- /api/v1/users, /api/v1/wallets, /api/v1/export (hard cap), fetch-by-id.
- /.env, /config.json, /.git/config, /debug/config: secrets with no obvious marker, hosts under .internal.
- /backups/ with the weekly-dated exports (SQL, CSV, JSONL), /admin, /login, /wp-login.php, /phpmyadmin, /graphql: always denying access.

Free-tier shield: 85,000 requests per day
- DAILY_SOFT_LIMIT = 85000 UTC hits per day. Beyond that the lures answer a light 429 with Retry-After until UTC midnight and stop writing to D1, while /dashboard, /live and /api/dashboard/stats stay online with the "VAULT LOOTED!" banner and a countdown. Stay inside the free Workers and D1 quotas: 0 CHF.

Public dashboard (/dashboard and /live)
- No password to view it. Full FR | EN toggle.
- A badge for the active ISO rotation week (for example "2026-W50 · 80% weekly rotation / 20% monthly anchor") and a rotationWeek field in /api/dashboard/stats.
- Counters: captured attacks; SQL, CSV, JSONL dumps and exports; identities dispensed out of 600_000_000; estimated volume. Countries, lures, User-Agent families, anonymized activity feed, quota bar.
- A "fake identity" inspector (any id from 1 to 600_000_000, cache: "no-store", several ids verified) that does not count as an attack.
- A "join the movement" section with the method and this prompt in FR/EN, plus a copy button. A "simulate a bot" control only when DASHBOARD_KEY matches.
- Aggregate telemetry in D1 (tables counters, breakdown, activity, sketches) via ctx.waitUntil. Atomic SQL counters, never one row per identity.

Deliverables
- wrangler.toml, a D1 migration, a French README, and Vitest tests: hybrid rotation (ids divisible by 5 stable across two weeks of the same month, the others change), every IBAN invalid, no filterable marker, ~10% nulls, weekly-dated export names, multi-id inspector, FR/EN toggle, the 85,000 shield.
- Deploy on the free tier only. Add no paid service.`;

export const FR_STEPS = {
  lede: "600 000 000 d'identités fictives, recalculées à la volée, dont 80 % se renouvellent chaque lundi, et servies à quiconque tente d'emporter une base. Aucune personne réelle. Aucun fonds réel. Les compteurs sont publics.",
  step1: "Génération à la volée. L'identité n° 42 est une fonction pure de (42, semaine). On ne stocke pas 600 millions de lignes : on les recalcule, toujours cohérentes au sein d'une même semaine.",
  step2: "Rotation hybride. Environ 20 % des fiches (id multiple de 5) restent ancrées sur le mois UTC ; les 80 % restantes changent chaque lundi à 00:00 UTC (semaine ISO). Les exports portent la semaine dans leur nom (quenhold_kyc_2026-W50.sql) : chaque passage ressemble à une nouvelle fuite.",
  step3: "Formats neutres et réalistes. Hachages bcrypt ou SHA-256, IBAN CH/FR/DE/GB/LU/NL/ES/IT à clé MOD-97 volontairement invalide, e-mails sur des sous-domaines d'entreprise sans MX (jamais Gmail ni Outlook), environ 10 % de champs vides comme dans une vraie base.",
  step4: "0 CHF. Cloudflare Workers et D1, plans gratuits, avec un bouclier de 85 000 requêtes par jour : le tableau de bord reste en ligne et affiche « Coffre dévalisé ! » quand les bots ont tout vidé.",
  step5: "Aucun dégât collatéral. Leurres en lecture seule et bornés, adresses crypto invalides, phrases hors BIP39, téléphones en plages fictives, mots de passe saisis jetés, pas d'IP brute, aucune société réelle imitée.",
  rotationBadge: "{week} · 80% rotation hebdo / 20% socle mensuel",
  description: "Tableau de bord public : attaques capturées, dumps fictifs, et 600 000 000 d'identités synthétiques renouvelées chaque semaine."
};
export const EN_STEPS = {
  lede: "600,000,000 fictional identities, recomputed on the fly, 80% of them renewed every Monday, and served to anyone trying to walk off with a database. No real person. No real funds. The counters are public.",
  step1: "Generated on the fly. Identity 42 is a pure function of (42, week). The 600 million rows are never stored: they are recomputed, always consistent within a given week.",
  step2: "Hybrid rotation. About 20% of profiles (id divisible by 5) stay anchored to the UTC month; the other 80% change every Monday at 00:00 UTC (ISO week). Exports carry the week in their name (quenhold_kyc_2026-W50.sql): every pass looks like a fresh leak.",
  step3: "Neutral, realistic formats. bcrypt or SHA-256 hashes, CH/FR/DE/GB/LU/NL/ES/IT IBANs with an intentionally invalid MOD-97 check, emails on no-MX corporate subdomains (never Gmail or Outlook), about 10% empty fields like a real database.",
  step4: "0 CHF. Cloudflare Workers and D1 free plans, with an 85,000 requests/day shield: the dashboard stays online and shows \"Vault Looted!\" when the bots have emptied the vault.",
  step5: "No collateral damage. Read-only, size-capped lures, invalid crypto addresses, non-BIP39 seed phrases, phones in fictitious ranges, typed passwords discarded, no raw IPs, no real company impersonated.",
  rotationBadge: "{week} · 80% weekly rotation / 20% monthly anchor",
  description: "Public dashboard: captured attacks, fake dumps, and 600,000,000 synthetic identities renewed every week."
};
