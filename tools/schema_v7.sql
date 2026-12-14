-- v7: one row per download (batch id only; never an IP address, never a payload)
CREATE TABLE IF NOT EXISTS canary_batches (id TEXT PRIMARY KEY, ts TEXT NOT NULL, week TEXT NOT NULL, kind TEXT NOT NULL, asn TEXT, path TEXT, rows INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS idx_canary_ts ON canary_batches (ts);
