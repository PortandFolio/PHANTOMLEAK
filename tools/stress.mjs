import { generateIdentity, MAX_ID } from "../worker/index.js";
let n = 0, t = Date.now();
const dates = [new Date("2026-12-13T10:00:00Z"), new Date("2027-03-01T00:00:00Z"), new Date("2027-12-28T23:00:00Z")];
for (const d of dates) {
  for (let i = 0; i < 100000; i++) { generateIdentity(1 + (i * 6007 + 13) % MAX_ID, d); n++; }
  for (const id of [1, 2, 5, MAX_ID, MAX_ID - 1]) { generateIdentity(id, d); n++; }
}
console.log("ok", n, (Date.now() - t) + "ms");
