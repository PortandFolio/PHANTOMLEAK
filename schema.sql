-- PhantomLeak D1 schema. Aggregates only:
-- no raw IP address, no submitted password, no stored identity warehouse.

CREATE TABLE IF NOT EXISTS counters (
  key TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO counters (key, n) VALUES
  ('requests', 0),
  ('dumps', 0),
  ('identities', 0),
  ('bytes', 0);

CREATE TABLE IF NOT EXISTS breakdown (
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (kind, name)
);

-- Rolling window of anonymized recent hits (pruned to the latest ~3000 rows).
-- asn_org: public network operator organization (ASN), never an IP address.
-- path:    requested pathname only, query string and fragment removed.
CREATE TABLE IF NOT EXISTS activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL,
  lure TEXT NOT NULL,
  country TEXT NOT NULL,
  ua TEXT NOT NULL,
  identities INTEGER NOT NULL,
  bytes INTEGER NOT NULL,
  dump INTEGER NOT NULL,
  asn_org TEXT,
  path TEXT
);

-- Compact sketches used to estimate distinct identities served.
CREATE TABLE IF NOT EXISTS sketches (
  name TEXT PRIMARY KEY,
  blob TEXT NOT NULL
);
