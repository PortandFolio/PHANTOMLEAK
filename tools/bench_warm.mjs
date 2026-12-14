import { bulkChunk, bulkSpec, bkKeys } from "../worker/index.js";
const now = new Date();
const kind = process.argv[2]; const n = Number(process.argv[3] || 1000);
const res = [];
for (let rep = 0; rep < 6; rep++) {
  const spec = bulkSpec({ kind, week: "2026-W50", now, rows: n, chunk: 250, k: bkKeys("bench"), batchHi: 1234 + rep, batchLo4: 5 });
  const t0 = performance.now();
  for (let f = 0; f < n; f += 250) bulkChunk(spec, f, Math.min(250, n - f));
  res.push(+(performance.now() - t0).toFixed(2));
}
console.log(kind, n, JSON.stringify(res));
