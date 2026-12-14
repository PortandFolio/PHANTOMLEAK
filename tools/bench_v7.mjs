// CPU benchmark of the bulk engine: node tools/bench_v7.mjs [rows-per-kind-json]
import { bulkChunk, bulkSpec, bkKeys, BK_ROWS } from "../worker/index.js";
const now = new Date();
const rows = process.argv[2] ? JSON.parse(process.argv[2]) : BK_ROWS;
const kinds = Object.keys(rows);
const enc = new TextEncoder();
const out = {};
for (const kind of kinds) {
  const n = rows[kind];
  const spec = bulkSpec({ kind, week: "2026-W50", now, rows: n, chunk: 250, k: bkKeys("bench"), batchHi: 123456789, batchLo4: 5 });
  const t0 = performance.now();
  let bytes = 0;
  for (let f = 0; f < n; f += 250) bytes += enc.encode(bulkChunk(spec, f, Math.min(250, n - f))).length;
  const ms = performance.now() - t0;
  out[kind] = { rows: n, ms: +ms.toFixed(2), usPerRow: +(ms / n * 1000).toFixed(2), bytes, bytesPerRow: Math.round(bytes / n) };
}
console.log(JSON.stringify(out));
