# PhantomLeak

**PhantomLeak** is a free, open-source synthetic-data honeypot that runs on **Cloudflare Workers + D1** (free tier only, $0). It poses as a fictional digital-asset custody provider and serves up to **600,000,000 deterministic fake identities** to automated scanners, scrapers and data harvesters. A public, bilingual (**FR / EN**) live observatory shows who is probing the trap, what they look for, and how many fake records have been handed out.

**Live observatory:** https://quenhold.phantomleak.workers.dev/live

> The lure site itself uses an original fictional brand ("Quenhold Digital Custody AG"). It does not impersonate any real company, and it never mentions PhantomLeak, so that scanners treat it as an ordinary target.

## Why

Stolen-data markets are flooded with real personal data. PhantomLeak adds large volumes of realistic but entirely fabricated records, so that buyers and aggregators can no longer tell which databases are trustworthy. Every fake profile is designed to look plausible to a human and to a script, while being unusable in the real world and harmless to real people.

## Key features

- **600M deterministic identities.** Each ID from 1 to 600,000,000 maps to exactly one profile for a given rotation period. The same ID returns the same profile through the API, the SQL/CSV/JSONL dumps and the dashboard inspector. Nothing is stored in bulk: profiles are generated on the fly.
- **Weekly hybrid anti-deduplication rotation.** About 80% of IDs rotate every Monday 00:00 UTC (ISO week), producing a fresh wave of 480M+ profiles each week. The other ~20% stay anchored to the monthly epoch, so cross-endpoint consistency checks still match. Export file names carry the ISO week (e.g. `quenhold_kyc_2026-W50.sql`).
- **Realistic, zero-collateral fakes.**
  - IBANs in real country formats (CH, FR, DE, GB, LU, NL, ES, IT) with **intentionally invalid MOD-97 checksums**.
  - Email addresses on unpublished **non-MX corporate subdomains**; never consumer providers (Gmail, Outlook, Yahoo, Proton, iCloud…) or real third-party domains.
  - Phone numbers only in reserved fictitious ranges.
  - Password hashes are random **bcrypt (`$2b$`) or SHA-256** strings that match no real password.
  - Crypto addresses are invalid/unspendable, and seed phrases are non-BIP39.
  - About 10% of optional fields are deterministically empty, like real database noise.
- **Layered lures.** `robots.txt`, `sitemap.xml`, `openapi.json`, HTML comments, `/.env`, `/.git/config`, `/backups/*`, `/api/v1/*` and scanner-bait paths lead bots from reconnaissance to the fake dumps.
- **Classic backup and export aliases.** Blind scanners that request common dump names (`/backup.sql`, `/users.csv`, `/export.jsonl`, `/users.json`, `/api/users`, `/v1/users`, and the same names under `/backups/`, `/backup/`, `/dumps/`, `/exports/`, and `/sql/`) receive a deterministic poisoned slice for that filename and ISO week. GET and HEAD only; POST is a 404. The daily 85,000-hit shield still applies.
- **Nginx-style open directories.** `/backups/`, `/backup/`, `/dumps/`, `/exports/`, and `/sql/` (with or without the trailing slash) list the current weekly archives plus a few classic filenames. `/sql/` lists only `.sql` files. Every linked file is a live lure. The index itself is logged as `backups_index` (not a dump).
- **Big streamed dumps.** SQL, CSV, JSON, and JSONL downloads are 2,000 to 4,000 rows, generated on the fly and dripped by a tarpit over 1 to 4 minutes so a harvester spends time on data that cannot be used.
- **Premium decoys.** `combo`, `fullz`, `cards`, and `wallet` listings look like stolen-data dumps and are invalid by construction: card numbers fail Luhn, IBANs fail MOD-97, Bitcoin bech32 and BIP39 seed checksums are wrong, and every email stays on a reserved non-deliverable domain.
- **Per-download canaries.** Each download is tagged with a random batch id and the ISO week. The id is never an IP address. A key-protected lookup reports whether that batch was served.
- **Live observatory dashboard** (`/live` and `/dashboard`, same page): KPIs, activity chart (24 h by hour / 14 days by day), most-probed paths, bot and scanner profiles, top countries, top network operators, trap yield, a weekly rotation log, bot time wasted, premium downloads, canary batches, an anonymized live feed, an identity inspector and a copy-paste AI prompt describing the engine.
- **IndexNow and sitemap.** The Worker serves a public IndexNow key file and a sitemap of the lure pages. The storefront never names this project.
- **Extra lure paths.** WordPress (`wp-login`, `xmlrpc`, `wp-config` backup, users API), `.aws` credentials, `.env` variants, `phpinfo`, Spring actuator, `server-status`, `.git/HEAD`, admin panels (phpMyAdmin, Adminer), and Telegram or mail-kit drops. Submitted bodies are discarded and nothing is stored or relayed.
- **Real-time context without IPs.** Each hit records the probed path (query strings and fragments stripped), the public network operator (ASN organization) from Cloudflare, the country and the User-Agent family.
- **Zero IP storage.** No raw IP address, no submitted password and no fake profile is ever written to the database. Only aggregates and a rolling window of anonymized activity are kept.
- **Free-tier guard.** `DAILY_SOFT_LIMIT` stays **85,000** lure hits per UTC day. Past that limit, lure endpoints return `429` and stop writing to D1 until midnight UTC, while the dashboard stays online and shows a "Vault Looted / Coffre dévalisé" banner.

## Repository layout

```
worker/index.js        Deployable Worker bundle (single ESM module, no runtime dependencies)
base/v2_index.js       Base bundle the build starts from
base/v4_deployed_index.js  Storefront baseline compared by the test suite
tools/build.sh         Rebuilds worker/index.js from base/ + tools/ sources
tools/patch_v3.mjs     Applies the lure, storefront and who/what (ASN + path) changes
tools/patch_v5.mjs     Applies the observatory dashboard
tools/patch_v6.mjs     Adds classic backup/export aliases and Nginx-style directory listings
tools/patch_v7.mjs     Adds streamed bulk dumps, the tarpit, premium decoys and canary batches
tools/patch_v8.mjs     Adds the extra WordPress, cloud, debug and kit lure paths
tools/schema_v7.sql    D1 table for canary batch ids (no IP, no payload)
tools/s_*.js           Modular source snippets inserted by the patch scripts
tools/*.mjs            Copy, narrative, theme and local helper scripts (smoke, bench, stress, render)
schema.sql             D1 schema (aggregates only)
wrangler.toml.example  Wrangler configuration template
test.mjs               Base Node.js test suite (node:test)
test_v7.mjs            Bulk dumps, tarpit, premium decoys, canaries, IndexNow
test_v8.mjs            Extra lure paths
```

## Quickstart: deploy your own instance

Requirements: Node.js 20+ and a free Cloudflare account. The free plan needs no credit card.

```bash
git clone https://github.com/PortandFolio/PHANTOMLEAK.git
cd PHANTOMLEAK
npm install -g wrangler      # or use: npx wrangler ...
wrangler login

# 1. Create the telemetry database and copy the printed database_id
wrangler d1 create phantomleak

# 2. Configure
cp wrangler.toml.example wrangler.toml
#    edit wrangler.toml and replace YOUR_D1_DATABASE_ID with your database_id

# 3. Create the tables (base aggregates, then the v7 canary batches)
wrangler d1 execute phantomleak --remote --file=schema.sql
wrangler d1 execute phantomleak --remote --file=tools/schema_v7.sql

# 4. Set the key that unlocks the "simulate a bot" test control (choose a long random value)
wrangler secret put DASHBOARD_KEY

# 5. Deploy
npm run build                # optional: rebuilds worker/index.js from the sources
wrangler deploy
```

Then open `https://<your-worker>.<your-subdomain>.workers.dev/live`.

### Run the tests

```bash
npm test          # node --test test.mjs test_v7.mjs test_v8.mjs
```

The suite checks deterministic generation, the weekly/monthly hybrid rotation, invalid MOD-97 IBANs, Luhn-failing cards, invalid bech32 and BIP39 checksums, reserved email domains, the absence of giveaway markers, path sanitization, no IP storage, canary batch ids, bot classification, the bilingual dashboard (including time wasted, premium downloads and canary KPIs) and the 85,000/day `429` shield.

## Privacy & ethics

- **Zero real personal data.** Every identity is generated algorithmically. No real person's data is collected, stored or served.
- **Zero consumer email domains.** Fake emails only use unpublished corporate-style subdomains that cannot receive mail, so no real mailbox owner can be affected.
- **Unusable financial identifiers.** IBANs fail the MOD-97 check, card numbers fail Luhn, bech32 and BIP39 checksums are invalid, and wallet addresses are unspendable. Premium combo, fullz, card and wallet decoys follow the same rules.
- **Zero IP logging.** Visitor IP addresses are never stored. A canary batch is a random id plus the ISO week, never an address. Telemetry is limited to counters, country/lure/User-Agent breakdowns, the public ASN organization and the sanitized requested path.
- **No real vulnerabilities.** All "leaks" are simulated, read-only and size-bounded. The Worker has no server, file system or real database behind it.
- **No impersonation.** The lure uses a fictional brand.

## License

[MIT](LICENSE) © 2026 PhantomLeak contributors.
