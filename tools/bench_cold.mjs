// first-call (cold) timing in a fresh process: node tools/bench_cold.mjs <kind> <rows>
import { bulkChunk, bulkSpec, bkKeys } from "../worker/index.js";
const kind = process.argv[2]; const n = Number(process.argv[3]);
const spec = bulkSpec({ kind, week: "2026-W50", now: new Date(), rows: n, chunk: 250, k: bkKeys("bench"), batchHi: 99, batchLo4: 5 });
const t0 = performance.now();
for (let f = 0; f < n; f += 250) bulkChunk(spec, f, Math.min(250, n - f));
console.log(kind, n, (performance.now() - t0).toFixed(1) + "ms");
