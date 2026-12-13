var KEY_SEEDS = new Map();
function keySeed(key) {
  let s = KEY_SEEDS.get(key);
  if (s === undefined) {
    s = 0xcbf29ce484222325n;
    for (let i = 0; i < key.length; i++) {
      s ^= BigInt(key.charCodeAt(i));
      s = s * 0x100000001b3n & MASK64;
    }
    s = (s ^ s >> 29n) * 0xbf58476d1ce4e5b9n & MASK64;
    s = (s ^ s >> 32n) & MASK64;
    if (KEY_SEEDS.size > 512) KEY_SEEDS.clear();
    KEY_SEEDS.set(key, s);
  }
  return s;
}
function rngForId(id, key) {
  const seed = BigInt(id) * 0xd1b54a32d192ed03n ^ keySeed(key) ^ 0xa5a5a5a5a5a5a5a5n;
  let [s0, s1, s2, s3] = splitmix64(seed);
  if ((s0 | s1 | s2 | s3) === 0) s0 = 2654435769;
  return xoshiro128ss(s0, s1, s2, s3);
}
function rotationKeys(now) {
  const d = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const dayStart = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const dow = new Date(dayStart).getUTCDay() || 7;
  const weekStart = dayStart - (dow - 1) * 864e5;
  const thursday = weekStart + 3 * 864e5;
  const isoYear = new Date(thursday).getUTCFullYear();
  const weekNo = Math.floor((thursday - Date.UTC(isoYear, 0, 1)) / 864e5 / 7) + 1;
  const week = isoYear + "-W" + String(weekNo).padStart(2, "0");
  const month = d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0");
  const monthStart = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
  return { week, month, weekStart, monthStart };
}
