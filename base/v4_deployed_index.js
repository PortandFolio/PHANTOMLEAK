var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/export.ts
function csv(value) {
  if (value === null || value === undefined) return "";
  const s = String(value).replace(/"/g, '""').replace(/\r|\n/g, " ");
  return '"' + s + '"';
}
__name(csv, "csv");
function q(value) {
  if (value === null || value === undefined) return "NULL";
  return "'" + String(value).replace(/'/g, "''") + "'";
}
__name(q, "q");
var USER_CSV = [
  "id",
  "full_name",
  "username",
  "email",
  "phone",
  "country",
  "city",
  "kyc_tier",
  "balance_usd",
  "iban",
  "card_last4",
  "btc_bech32",
  "btc_legacy",
  "eth_address",
  "password_hash",
  "api_key",
  "created_at"
];
function usersCsv(users) {
  const lines = [USER_CSV.join(",")];
  for (const u of users) {
    lines.push(
      [u.id, u.full_name, u.username, u.email, u.phone, u.country, u.city, u.kyc_tier, u.balance_usd, u.iban, u.card_last4, u.btc_bech32, u.btc_legacy, u.eth_address, u.password_hash, u.api_key, u.created_at].map(csv).join(",")
    );
  }
  return lines.join("\n") + "\n";
}
__name(usersCsv, "usersCsv");
function walletsCsv(users) {
  const lines = [["id", "username", "btc_bech32", "btc_legacy", "eth_address", "balance_btc", "balance_eth", "balance_usd"].join(",")];
  for (const u of users) {
    lines.push(
      [u.id, u.username, u.btc_bech32, u.btc_legacy, u.eth_address, u.balance_btc, u.balance_eth, u.balance_usd].map(csv).join(",")
    );
  }
  return lines.join("\n") + "\n";
}
__name(walletsCsv, "walletsCsv");
function walletsJsonl(users) {
  return users.map(function (u) { return JSON.stringify(walletView(u)); }).join("\n") + "\n";
}
__name(walletsJsonl, "walletsJsonl");
function usersSql(users, week) {
  const lines = [
    "--",
    "-- PostgreSQL database dump",
    "--",
    "",
    "-- Dumped from database version 15.4",
    "-- Dumped by pg_dump version 15.4",
    "-- Snapshot: " + week,
    "",
    "SET statement_timeout = 0;",
    "SET client_encoding = 'UTF8';",
    "",
    "BEGIN;"
  ];
  for (const u of users) {
    lines.push(
      "INSERT INTO public.users (id, full_name, username, email, phone, country, city, kyc_tier, balance_usd, iban, card_last4, password_hash, btc_bech32, btc_legacy, eth_address, seed_phrase, created_at) VALUES (" + [
        u.id,
        q(u.full_name),
        q(u.username),
        q(u.email),
        q(u.phone),
        q(u.country),
        q(u.city),
        q(u.kyc_tier),
        q(u.balance_usd),
        q(u.iban),
        q(u.card_last4),
        q(u.password_hash),
        q(u.btc_bech32),
        q(u.btc_legacy),
        q(u.eth_address),
        q(u.seed_phrase),
        q(u.created_at)
      ].join(", ") + ");"
    );
  }
  lines.push("COMMIT;");
  return lines.join("\n") + "\n";
}
__name(usersSql, "usersSql");

// src/checksum.ts
var SHA_K = new Uint32Array([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
function rotr(x, n) {
  return x >>> n | x << 32 - n;
}
__name(rotr, "rotr");
function sha256(data) {
  const bitLen = data.length * 8;
  const len = data.length + 9 + 63 >> 6 << 6;
  const buf = new ArrayBuffer(len);
  const bytes = new Uint8Array(buf);
  bytes.set(data);
  bytes[data.length] = 128;
  const view = new DataView(buf);
  view.setUint32(len - 8, Math.floor(bitLen / 4294967296), false);
  view.setUint32(len - 4, bitLen >>> 0, false);
  let h0 = 1779033703;
  let h1 = 3144134277;
  let h2 = 1013904242;
  let h3 = 2773480762;
  let h4 = 1359893119;
  let h5 = 2600822924;
  let h6 = 528734635;
  let h7 = 1541459225;
  const w = new Uint32Array(64);
  for (let i = 0; i < len; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = view.getUint32(i + t * 4, false);
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ w[t - 15] >>> 3;
      const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ w[t - 2] >>> 10;
      w[t] = w[t - 16] + s0 + w[t - 7] + s1 >>> 0;
    }
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;
    for (let t = 0; t < 64; t++) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = e & f ^ ~e & g;
      const temp1 = h + s1 + ch + SHA_K[t] + w[t] >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = a & b ^ a & c ^ b & c;
      const temp2 = s0 + maj >>> 0;
      h = g;
      g = f;
      f = e;
      e = d + temp1 >>> 0;
      d = c;
      c = b;
      b = a;
      a = temp1 + temp2 >>> 0;
    }
    h0 = h0 + a >>> 0;
    h1 = h1 + b >>> 0;
    h2 = h2 + c >>> 0;
    h3 = h3 + d >>> 0;
    h4 = h4 + e >>> 0;
    h5 = h5 + f >>> 0;
    h6 = h6 + g >>> 0;
    h7 = h7 + h >>> 0;
  }
  const out = new Uint8Array(32);
  const ov = new DataView(out.buffer);
  ov.setUint32(0, h0, false);
  ov.setUint32(4, h1, false);
  ov.setUint32(8, h2, false);
  ov.setUint32(12, h3, false);
  ov.setUint32(16, h4, false);
  ov.setUint32(20, h5, false);
  ov.setUint32(24, h6, false);
  ov.setUint32(28, h7, false);
  return out;
}
__name(sha256, "sha256");
function toHex(bytes) {
  let s = "";
  for (const b of bytes) s += b.toString(16).padStart(2, "0");
  return s;
}
__name(toHex, "toHex");
var B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function base58Encode(bytes) {
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++;
  if (zeros === bytes.length) return "1".repeat(bytes.length);
  const digits = [];
  for (let i = zeros; i < bytes.length; i++) {
    let carry = bytes[i];
    for (let j = 0; j < digits.length; j++) {
      const x = digits[j] * 256 + carry;
      digits[j] = x % 58;
      carry = x / 58 | 0;
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = carry / 58 | 0;
    }
  }
  let str = "1".repeat(zeros);
  for (let i = digits.length - 1; i >= 0; i--) str += B58[digits[i]];
  return str;
}
__name(base58Encode, "base58Encode");
function base58Decode(input) {
  const map = new Int16Array(128).fill(-1);
  for (let i = 0; i < B58.length; i++) map[B58.charCodeAt(i)] = i;
  let zeros = 0;
  while (zeros < input.length && input[zeros] === "1") zeros++;
  const b256 = [];
  for (let i = zeros; i < input.length; i++) {
    const code = input.charCodeAt(i);
    const val = code < 128 ? map[code] : -1;
    if (val < 0) return null;
    let carry = val;
    for (let j = 0; j < b256.length; j++) {
      carry += b256[j] * 58;
      b256[j] = carry & 255;
      carry >>= 8;
    }
    while (carry > 0) {
      b256.push(carry & 255);
      carry >>= 8;
    }
  }
  const out = new Uint8Array(zeros + b256.length);
  for (let i = 0; i < b256.length; i++) out[out.length - 1 - i] = b256[i];
  return out;
}
__name(base58Decode, "base58Decode");
function base58Check(version, payload, corrupt) {
  const core = new Uint8Array(1 + payload.length);
  core[0] = version;
  core.set(payload, 1);
  const hash = sha256(sha256(core));
  const full = new Uint8Array(core.length + 4);
  full.set(core, 0);
  full.set(hash.subarray(0, 4), core.length);
  if (corrupt) full[full.length - 1] ^= 255;
  return base58Encode(full);
}
__name(base58Check, "base58Check");
function base58CheckOk(addr) {
  const raw = base58Decode(addr);
  if (!raw || raw.length < 5) return false;
  const core = raw.subarray(0, raw.length - 4);
  const hash = sha256(sha256(core));
  for (let i = 0; i < 4; i++) {
    if (hash[i] !== raw[raw.length - 4 + i]) return false;
  }
  return true;
}
__name(base58CheckOk, "base58CheckOk");
var BECH = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
var GEN = [996825010, 642813549, 513874426, 1027748829, 705979059];
function polymod(values) {
  let chk = 1;
  for (const v of values) {
    const top2 = chk >>> 25;
    chk = ((chk & 33554431) << 5 ^ v) >>> 0;
    for (let i = 0; i < 5; i++) {
      if (top2 >>> i & 1) chk = (chk ^ GEN[i]) >>> 0;
    }
  }
  return chk >>> 0;
}
__name(polymod, "polymod");
function hrpExpand(hrp) {
  const ret = [];
  for (let i = 0; i < hrp.length; i++) ret.push(hrp.charCodeAt(i) >> 5);
  ret.push(0);
  for (let i = 0; i < hrp.length; i++) ret.push(hrp.charCodeAt(i) & 31);
  return ret;
}
__name(hrpExpand, "hrpExpand");
function createChecksum(hrp, data) {
  const values = hrpExpand(hrp).concat(data, [0, 0, 0, 0, 0, 0]);
  const mod = polymod(values) ^ 1;
  const ret = [];
  for (let p = 0; p < 6; p++) ret.push(mod >>> 5 * (5 - p) & 31);
  return ret;
}
__name(createChecksum, "createChecksum");
function convertBits(data, from, to, pad2) {
  let acc = 0;
  let bits = 0;
  const ret = [];
  const maxv = (1 << to) - 1;
  for (const value of data) {
    acc = acc << from | value;
    bits += from;
    while (bits >= to) {
      bits -= to;
      ret.push(acc >> bits & maxv);
    }
  }
  if (pad2 && bits > 0) ret.push(acc << to - bits & maxv);
  return ret;
}
__name(convertBits, "convertBits");
function bech32String(hrp, dataWithChecksum) {
  let out = hrp + "1";
  for (const d of dataWithChecksum) out += BECH[d];
  return out;
}
__name(bech32String, "bech32String");
function btcBech32(program, corrupt) {
  const data = [0, ...convertBits(program, 8, 5, true)];
  const checksum = createChecksum("bc", data);
  if (corrupt) checksum[5] = (checksum[5] + 1) % 32;
  return bech32String("bc", data.concat(checksum));
}
__name(btcBech32, "btcBech32");
function bech32Ok(addr) {
  const lower = addr.toLowerCase();
  if (lower !== addr && addr !== addr.toUpperCase()) return false;
  const pos = lower.lastIndexOf("1");
  if (pos < 1 || pos + 7 > lower.length) return false;
  const hrp = lower.slice(0, pos);
  const data = [];
  for (const c of lower.slice(pos + 1)) {
    const v = BECH.indexOf(c);
    if (v < 0) return false;
    data.push(v);
  }
  return polymod(hrpExpand(hrp).concat(data)) === 1;
}
__name(bech32Ok, "bech32Ok");
function syntheticEth(bytes) {
  let hex = "";
  for (const b of bytes) hex += b.toString(16).padStart(2, "0");
  const body = (hex.slice(0, 20) + "q" + hex.slice(21)).split("");
  const sum = bytes.reduce((acc, b) => acc + b, 0) & 15;
  body[39] = "0123456789abcdef"[sum + 1 & 15];
  return "0x" + body.join("");
}
__name(syntheticEth, "syntheticEth");
function ibanMod97(iban) {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let rest = 0;
  for (const ch of rearranged) {
    const chunk = ch >= "A" && ch <= "Z" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of chunk) rest = (rest * 10 + (d.charCodeAt(0) - 48)) % 97;
  }
  return rest;
}
__name(ibanMod97, "ibanMod97");
var IBAN_COUNTRIES = ["CH", "FR", "DE", "GB", "LU", "NL", "ES", "IT"];
var IBAN_LENGTH = { CH: 21, FR: 27, DE: 22, GB: 22, LU: 20, NL: 18, ES: 24, IT: 27 };
function ibanDigits(rng, n) {
  let out = "";
  for (let i = 0; i < n; i++) out += String(nextInt(rng, 10));
  return out;
}
function ibanLetters(rng, n) {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  let out = "";
  for (let i = 0; i < n; i++) out += a[nextInt(rng, a.length)];
  return out;
}
function ibanAlnum(rng, n) {
  const a = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let out = "";
  for (let i = 0; i < n; i++) out += a[nextInt(rng, a.length)];
  return out;
}
function ibanBban(cc, rng) {
  switch (cc) {
    case "CH": return ibanDigits(rng, 5) + ibanAlnum(rng, 12);
    case "FR": return ibanDigits(rng, 10) + ibanAlnum(rng, 11) + ibanDigits(rng, 2);
    case "DE": return ibanDigits(rng, 18);
    case "GB": return ibanLetters(rng, 4) + ibanDigits(rng, 14);
    case "LU": return ibanDigits(rng, 3) + ibanAlnum(rng, 13);
    case "NL": return ibanLetters(rng, 4) + ibanDigits(rng, 10);
    case "ES": return ibanDigits(rng, 20);
    default: return ibanLetters(rng, 1) + ibanDigits(rng, 10) + ibanAlnum(rng, 12);
  }
}
function syntheticIban(cc, rng) {
  const bban = ibanBban(cc, rng);
  const valid = 98 - ibanMod97(cc + "00" + bban);
  const check = 2 + (valid - 2 + 1 + nextInt(rng, 96)) % 97;
  const iban = cc + String(check).padStart(2, "0") + bban;
  if (iban.length !== IBAN_LENGTH[cc] || ibanMod97(iban) === 1) throw new Error("could not build an invalid IBAN");
  return iban;
}
__name(syntheticIban, "syntheticIban");

// src/prng.ts
function rotl32(x, k) {
  return (x << k | x >>> 32 - k) >>> 0;
}
__name(rotl32, "rotl32");
function xoshiro128ss(a, b, c, d) {
  let s0 = a >>> 0;
  let s1 = b >>> 0;
  let s2 = c >>> 0;
  let s3 = d >>> 0;
  return () => {
    const result = Math.imul(rotl32(Math.imul(s1, 5) >>> 0, 7), 9) >>> 0;
    const t = s1 << 9 >>> 0;
    s2 ^= s0;
    s3 ^= s1;
    s1 ^= s2;
    s0 ^= s3;
    s2 ^= t;
    s3 = rotl32(s3, 11);
    return result;
  };
}
__name(xoshiro128ss, "xoshiro128ss");
var MASK64 = (1n << 64n) - 1n;
function splitmix64(seed) {
  let z = seed & MASK64;
  const out = [];
  for (let i = 0; i < 4; i++) {
    z = z + 0x9e3779b97f4a7c15n & MASK64;
    let x = z;
    x = (x ^ x >> 30n) * 0xbf58476d1ce4e5b9n & MASK64;
    x = (x ^ x >> 27n) * 0x94d049bb133111ebn & MASK64;
    x = (x ^ x >> 31n) & MASK64;
    out.push(Number(x & 0xffffffffn) >>> 0);
  }
  return out;
}
__name(splitmix64, "splitmix64");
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
__name(rngForId, "rngForId");
function nextInt(rng, bound) {
  return rng() % bound;
}
__name(nextInt, "nextInt");
function fillBytes(rng, n) {
  const out = new Uint8Array(n);
  for (let i = 0; i < n; ) {
    const x = rng();
    out[i++] = x & 255;
    if (i < n) out[i++] = x >>> 8 & 255;
    if (i < n) out[i++] = x >>> 16 & 255;
    if (i < n) out[i++] = x >>> 24 & 255;
  }
  return out;
}
__name(fillBytes, "fillBytes");
function biasedInt(rng, maxExclusive) {
  const a = BigInt(rng());
  const b = BigInt(rng());
  const denom = 4294967296n * 4294967296n;
  return Number(a * b * BigInt(maxExclusive) / denom);
}
__name(biasedInt, "biasedInt");
function uniformBelow(rng, span) {
  return Number(BigInt(rng()) * BigInt(span) / 4294967296n);
}
__name(uniformBelow, "uniformBelow");

// src/safety.ts
var EMAIL = /^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?@(?:[a-z0-9-]+[.])+(?:quenhold-[a-z0-9-]+[.]workers[.]dev|(?:quenhold|quenhold-group|qh-custody|qh-vault|qh-trust)[.]internal)$/;
var BANNED_MAIL = /@(?:gmail|googlemail|outlook|hotmail|live|yahoo|ymail|icloud|me|mac|proton|protonmail|pm|aol|gmx|zoho|fastmail|hey|msn|yandex|bluewin|libero|orange|free|laposte|web|t-online)[.]/i;
var BANNED_MAIL_EXTRA = /example[.](?:com|org|net)|[.]invalid$|[.]example$|[.]test$|[.]localhost$/i;
var PHONE_BY_COUNTRY = {
  US: /^[+]1[- ]?555[- ]?01[0-9]{2}$/,
  GB: /^[+]44[- ]?7700[- ]?900[0-9]{3}$/,
  CH: /^[+]41[- ]?70[- ]?000[- ]?[0-9]{4}$/,
  FR: /^[+]33[- ]?6[- ]?00[- ]?00[- ]?[0-9]{4}$/
};
var BANNED_KEY = /^(AKIA|ASIA|sk_live_|sk_test_|rk_live_|ghp_|github_pat_|xox[baprs]-|AIza)/;
function breakLongDigits(input, replacement) {
  let run = 0;
  let out = "";
  for (const ch of input) {
    if (ch >= "0" && ch <= "9") {
      run += 1;
      if (run >= 12) {
        out += replacement;
        run = 0;
        continue;
      }
    } else {
      run = 0;
    }
    out += ch;
  }
  return out;
}
__name(breakLongDigits, "breakLongDigits");
function denoise(input, repl) {
  let out = input;
  for (let guard = 0; guard < 8; guard++) {
    const m = /syn|fake|test|demo|dummy|sample|zz|xprv|xpub|ypub|zpub/i.exec(out);
    if (!m) return out;
    out = out.slice(0, m.index) + repl + out.slice(m.index + 1);
  }
  return out;
}
function enforceSafety(user) {
  if (!EMAIL.test(user.email) || BANNED_MAIL.test(user.email) || BANNED_MAIL_EXTRA.test(user.email)) throw new Error("unsafe email");
  const phoneRe = PHONE_BY_COUNTRY[user.country_code];
  if (user.phone !== null && (!phoneRe || !phoneRe.test(user.phone))) throw new Error("unsafe phone");
  if (user.iban !== null) {
    const want = IBAN_LENGTH[user.iban.slice(0, 2)];
    if (!want || user.iban.length !== want || !/^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/.test(user.iban) || ibanMod97(user.iban) === 1) {
      throw new Error("unsafe iban");
    }
  }
  if (!/^bc1q[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38}$/.test(user.btc_bech32) || bech32Ok(user.btc_bech32)) {
    throw new Error("unsafe bech32");
  }
  if (!/^1[1-9A-HJ-NP-Za-km-z]{20,40}$/.test(user.btc_legacy) || base58CheckOk(user.btc_legacy)) {
    throw new Error("unsafe legacy address");
  }
  if (!/^0x[0-9a-f]{20}q[0-9a-f]{19}$/.test(user.eth_address)) throw new Error("unsafe eth");
  if (/[0-9a-fA-F]{40}/.test(user.eth_address)) throw new Error("eth slice");
  if (!/^[$]2b[$](?:10|12)[$][./A-Za-z0-9]{53}$/.test(user.password_hash) && !/^[0-9a-f]{64}$/.test(user.password_hash)) {
    throw new Error("unsafe password hash");
  }
  if (user.api_key !== null && (!/^(?:qh_live_|cust_sk_|vault_tok_)[0-9a-f]{24,32}$/.test(user.api_key) || BANNED_KEY.test(user.api_key))) {
    throw new Error("unsafe api key");
  }
  if (user.card_last4 !== null && !/^[0-9]{4}$/.test(user.card_last4)) throw new Error("unsafe card");
  const words = user.seed_phrase.split(" ");
  if (words.length !== 12 || words.some((w) => w.length < 9 || !/^[a-z]+$/.test(w))) {
    throw new Error("unsafe seed");
  }
  const blob = [
    user.email,
    user.phone,
    user.card_last4,
    user.btc_bech32,
    user.btc_legacy,
    user.eth_address,
    user.api_key,
    user.seed_phrase,
    ...user.transactions.map((t) => t.ref)
  ].filter((v) => v !== null).join("|");
  if (/[0-9]{13,}/.test(blob)) throw new Error("digit run");
  if (/[0-9a-fA-F]{40}/.test(blob)) throw new Error("hex run");
  if (/xprv|xpub|ypub|zpub|-----BEGIN/.test(blob)) throw new Error("key material");
}
__name(enforceSafety, "enforceSafety");

// src/types.ts
var MIN_ID = 1;
var MAX_ID = 6e8;

// src/identity.ts
var SEED_WORDS = [
  "honeycomb",
  "moonlight",
  "paperback",
  "riverbank",
  "sandstone",
  "starlight",
  "wildflower",
  "cloudberry",
  "dragonfly",
  "evergreen",
  "firelight",
  "goldfinch",
  "kingfisher",
  "lighthouse",
  "meadowlark",
  "nightshade",
  "porcelain",
  "quartzite",
  "snowdrift",
  "waterfall",
  "buttercup",
  "cranberry",
  "quicksand",
  "sunflower",
  "tumbleweed",
  "underbrush",
  "whalebone",
  "gooseberry",
  "elmshadow",
  "yellowbird",
  "brickhouse",
  "candlewick"
];
var MAIL_DOMAINS = [
  "mail.quenhold-custody.workers.dev",
  "clients.quenhold-net.workers.dev",
  "vault.quenhold-hq.workers.dev",
  "corp.quenhold-pay.workers.dev",
  "desk.quenhold-eu.workers.dev",
  "ch.quenhold-mail.workers.dev",
  "ops.quenhold-ledger.workers.dev",
  "kyc.quenhold-trust.workers.dev",
  "billing.quenhold-clearing.workers.dev",
  "inbox.quenhold-prime.workers.dev",
  "notify.quenhold-vault.workers.dev",
  "team.quenhold-capital.workers.dev",
  "relay.quenhold-treasury.workers.dev",
  "accounts.quenhold-settle.workers.dev",
  "onboarding.quenhold-assets.workers.dev",
  "support.quenhold-fiduciary.workers.dev",
  "finance.quenhold-reserve.workers.dev",
  "corp.quenhold.internal",
  "mail.quenhold.internal",
  "ops.qh-custody.internal",
  "ch.qh-custody.internal",
  "clients.qh-vault.internal",
  "hr.quenhold-group.internal",
  "finance.quenhold-group.internal",
  "eu.quenhold-group.internal",
  "compliance.qh-trust.internal"
];
var KYC = ["none", "basic", "verified", "enhanced", "institutional"];
var TX_TYPES = ["custody_deposit", "custody_withdrawal", "internal_transfer", "custody_fee"];
var TX_ASSETS = ["BTC", "ETH", "USDC"];
var CREATED_START = Date.UTC(2019, 0, 1);
var REGIONS = [
  {
    code: "US",
    country: "United States",
    cities: ["Austin", "Madison", "Boise", "Raleigh", "Spokane", "Tulsa", "Reno", "Lincoln"],
    first: ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda", "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Nancy", "Daniel", "Lisa"],
    last: ["Walker", "Hayes", "Bennett", "Powell", "Long", "Patterson", "Hughes", "Flores", "Butler", "Simmons", "Foster", "Bryant", "Alexander", "Russell", "Griffin", "Myers", "Ford", "Hamilton", "Graham", "Sullivan", "West", "Cole"]
  },
  {
    code: "GB",
    country: "United Kingdom",
    cities: ["Manchester", "Bristol", "Leeds", "York", "Exeter", "Norwich", "Bath", "Oxford"],
    first: ["Oliver", "Amelia", "George", "Isla", "Harry", "Ava", "Jack", "Mia", "Jacob", "Emily", "Charlie", "Grace", "Oscar", "Lily", "Henry", "Chloe", "Alfie", "Sophie", "Leo", "Evie", "Freddie", "Poppy", "Archie", "Ella"],
    last: ["Clarke", "Wright", "Green", "Hall", "Wood", "Turner", "Parker", "Collins", "Edwards", "Campbell", "Mitchell", "Roberts", "Carter", "Phillips", "Shaw", "Barnes", "Fisher", "Murray", "Wallace", "Holmes", "Palmer", "Hunt", "Reid"]
  },
  {
    code: "CH",
    country: "Switzerland",
    cities: ["Lausanne", "Lucerne", "Basel", "Bern", "Winterthur", "Lugano", "Thun", "Sion"],
    first: ["Lukas", "Lena", "Noah", "Mia", "Finn", "Emma", "Leon", "Sofia", "Nico", "Laura", "Elias", "Nina", "Julian", "Clara", "Samuel", "Anna", "Andreas", "Martina", "Stefan", "Julia", "Markus", "Sandra", "Jonas", "Elena"],
    last: ["Meier", "Schmid", "Keller", "Weber", "Huber", "Steiner", "Gerber", "Baumann", "Frei", "Roth", "Berger", "Kuhn", "Blum", "Vogt", "Graf", "Wyss", "Fuchs", "Brunner", "Hofer", "Pfister", "Vogel", "Bucher", "Zimmermann"]
  },
  {
    code: "FR",
    country: "France",
    cities: ["Lyon", "Nantes", "Lille", "Toulouse", "Rennes", "Dijon", "Bordeaux", "Grenoble"],
    first: ["Camille", "Manon", "Lucas", "Lea", "Hugo", "Chloe", "Louis", "Jade", "Nathan", "Louise", "Enzo", "Alice", "Raphael", "Lina", "Arthur", "Rose", "Ethan", "Juliette", "Adam", "Ines", "Paul", "Sarah", "Tom", "Anna"],
    last: ["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Petit", "Durand", "Leroy", "Moreau", "Simon", "Laurent", "Michel", "Garcia", "Bertrand", "Roux", "Vincent", "Fournier", "Morel", "Girard", "Andre", "Mercier", "Dupont", "Lambert"]
  }
];
function pad(n, width) {
  return n.toString().padStart(width, "0");
}
__name(pad, "pad");
function slug(name) {
  return name.toLowerCase().replace(/[^a-z]/g, "");
}
__name(slug, "slug");
function units(minor, decimals) {
  const s = String(Math.abs(minor)).padStart(decimals + 1, "0");
  return `${s.slice(0, -decimals)}.${s.slice(-decimals)}`;
}
__name(units, "units");
function phoneFor(code, rng) {
  const sep = ["-", " ", ""][nextInt(rng, 3)];
  if (code === "US") return "+1" + sep + "555" + sep + "01" + pad(nextInt(rng, 100), 2);
  if (code === "GB") return "+44" + sep + "7700" + sep + "900" + pad(nextInt(rng, 1e3), 3);
  if (code === "CH") return "+41" + sep + "70" + sep + "000" + sep + pad(nextInt(rng, 1e4), 4);
  return "+33" + sep + "6" + sep + "00" + sep + "00" + sep + pad(nextInt(rng, 1e4), 4);
}
__name(phoneFor, "phoneFor");
function pickWords(rng) {
  const idxs = SEED_WORDS.map((_, i) => i);
  for (let i = 0; i < 12; i++) {
    const j = i + nextInt(rng, SEED_WORDS.length - i);
    const tmp = idxs[i];
    idxs[i] = idxs[j];
    idxs[j] = tmp;
  }
  return idxs.slice(0, 12).map((i) => SEED_WORDS[i]).join(" ");
}
__name(pickWords, "pickWords");
function txAmount(asset, rng) {
  if (asset === "BTC") return units(biasedInt(rng, 5e7), 8);
  if (asset === "ETH") return units(biasedInt(rng, 4e6), 6);
  return units(biasedInt(rng, 25e6), 2);
}
__name(txAmount, "txAmount");
var BCRYPT_ALPHA = "./ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
var KEY_PREFIXES = ["qh_live_", "cust_sk_", "vault_tok_"];
function pickChar(rng, alphabet) {
  return alphabet[nextInt(rng, alphabet.length)];
}
function randomFrom(rng, alphabet, n) {
  let out = "";
  for (let i = 0; i < n; i++) out += pickChar(rng, alphabet);
  return out;
}
function bcryptHash(rng) {
  const cost = nextInt(rng, 100) < 75 ? "10" : "12";
  const salt = randomFrom(rng, BCRYPT_ALPHA, 21) + pickChar(rng, ".Oeu");
  const digest = randomFrom(rng, BCRYPT_ALPHA, 30) + pickChar(rng, ".CGKOSWaeimquy26");
  return "$2b$" + cost + "$" + salt + digest;
}
function buildIdentity(id, now, attempt) {
  if (!Number.isInteger(id) || id < MIN_ID || id > MAX_ID) {
    throw new RangeError("id out of range");
  }
  const rot = rotationKeys(now);
  const anchored = id % 5 === 0;
  const rng = rngForId(id, (anchored ? "M:" + rot.month : "W:" + rot.week) + (attempt ? "#" + attempt : ""));
  const endMs = anchored ? rot.monthStart : rot.weekStart;
  const region = REGIONS[nextInt(rng, REGIONS.length)];
  const first = region.first[nextInt(rng, region.first.length)];
  const last = region.last[nextInt(rng, region.last.length)];
  const city = region.cities[nextInt(rng, region.cities.length)];
  const domain = MAIL_DOMAINS[nextInt(rng, MAIL_DOMAINS.length)];
  const suffix = pad(nextInt(rng, 100), 2);
  const username = slug(first) + "." + slug(last) + suffix;
  const mailStyle = nextInt(rng, 3);
  const local = mailStyle === 0 ? username : mailStyle === 1 ? slug(first).slice(0, 1) + slug(last) + suffix : slug(first) + "_" + slug(last);
  const kyc = KYC[nextInt(rng, KYC.length)];
  const btcBytes = fillBytes(rng, 20);
  const legacyBytes = fillBytes(rng, 20);
  const ethBytes = fillBytes(rng, 20);
  const ownIban = region.code !== "US" && nextInt(rng, 100) < 70;
  const ibanCc = ownIban ? region.code : IBAN_COUNTRIES[nextInt(rng, IBAN_COUNTRIES.length)];
  const iban = syntheticIban(ibanCc, rng);
  const hashKind = nextInt(rng, 100);
  const hashSource = hashKind < 60 ? bcryptHash(rng) : toHex(fillBytes(rng, 32));
  const keyBody = toHex(fillBytes(rng, nextInt(rng, 100) < 70 ? 16 : 12));
  const keyPrefix = KEY_PREFIXES[nextInt(rng, KEY_PREFIXES.length)];
  const recent = nextInt(rng, 100) < 30;
  const spanStart = recent ? endMs - 150 * 864e5 : CREATED_START;
  const createdMs = spanStart + uniformBelow(rng, endMs - spanStart);
  const phone = phoneFor(region.code, rng);
  const card = pad(nextInt(rng, 1e4), 4);
  const nullPhone = nextInt(rng, 100) < 10;
  const nullIban = nextInt(rng, 100) < 10;
  const nullCard = nextInt(rng, 100) < 10;
  const nullCity = nextInt(rng, 100) < 10;
  const nullKey = nextInt(rng, 100) < 10;
  const txCount = 3 + nextInt(rng, 4);
  const transactions = [];
  for (let i = 0; i < txCount; i++) {
    const asset = TX_ASSETS[nextInt(rng, TX_ASSETS.length)];
    const offset = uniformBelow(rng, Math.max(1, endMs - createdMs));
    const other = 1 + uniformBelow(rng, MAX_ID);
    transactions.push({
      ref: "tx_" + toHex(fillBytes(rng, 8)),
      at: new Date(createdMs + offset).toISOString(),
      type: TX_TYPES[nextInt(rng, TX_TYPES.length)],
      asset,
      amount: txAmount(asset, rng),
      counterparty: "acct-" + other
    });
  }
  const user = {
    id,
    full_name: first + " " + last,
    username,
    email: local + "@" + domain,
    phone: nullPhone ? null : phone,
    country: region.country,
    country_code: region.code,
    city: nullCity ? null : city,
    kyc_tier: kyc,
    balance_usd: units(biasedInt(rng, 25e7), 2),
    balance_btc: units(biasedInt(rng, 12e8), 8),
    balance_eth: units(biasedInt(rng, 18e7), 6),
    btc_bech32: btcBech32(btcBytes, true),
    btc_legacy: base58Check(0, legacyBytes, true),
    eth_address: syntheticEth(ethBytes),
    iban: nullIban ? null : iban,
    card_last4: nullCard ? null : card,
    password_hash: hashSource,
    api_key: nullKey ? null : keyPrefix + keyBody,
    seed_phrase: pickWords(rng),
    created_at: new Date(createdMs).toISOString(),
    transactions
  };
  user.btc_bech32 = invalidateBech32(denoise(breakLongDigits(user.btc_bech32, "q"), "q"));
  user.btc_legacy = invalidateBase58(denoise(breakLongDigits(user.btc_legacy, "A"), "q"));
  user.eth_address = breakLongDigits(user.eth_address, "a");
  user.password_hash = denoise(breakLongDigits(user.password_hash, "a"), "q");
  if (user.api_key !== null) user.api_key = breakLongDigits(user.api_key, "a");
  for (const tx of user.transactions) tx.ref = breakLongDigits(tx.ref, "a");
  enforceSafety(user);
  return user;
}

function generateIdentity(id, now) {
  let lastError;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      return buildIdentity(id, now, attempt);
    } catch (error) {
      if (error instanceof RangeError) throw error;
      lastError = error;
    }
  }
  throw lastError;
}
__name(generateIdentity, "generateIdentity");
var BECH2 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
var B582 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function invalidateBech32(addr) {
  if (!bech32Ok(addr)) return addr;
  const chars = addr.split("");
  for (let i = chars.length - 1; i > 3; i--) {
    for (const c of BECH2) {
      if (c === chars[i]) continue;
      chars[i] = c;
      const next = chars.join("");
      if (!bech32Ok(next)) return next;
    }
  }
  return addr;
}
__name(invalidateBech32, "invalidateBech32");
function invalidateBase58(addr) {
  if (!base58CheckOk(addr)) return addr;
  const chars = addr.split("");
  for (let i = chars.length - 1; i > 0; i--) {
    for (const c of B582) {
      if (c === chars[i]) continue;
      chars[i] = c;
      const next = chars.join("");
      if (!base58CheckOk(next) && /^1[1-9A-HJ-NP-Za-km-z]+$/.test(next)) return next;
    }
  }
  return addr;
}
__name(invalidateBase58, "invalidateBase58");
function walletView(user) {
  return {
    id: user.id,
    username: user.username,
    kyc_tier: user.kyc_tier,
    balance_btc: user.balance_btc,
    balance_eth: user.balance_eth,
    balance_usd: user.balance_usd,
    btc_bech32: user.btc_bech32,
    btc_legacy: user.btc_legacy,
    eth_address: user.eth_address,
    created_at: user.created_at
  };
}
__name(walletView, "walletView");

// src/http.ts
function esc(value) {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}
__name(esc, "esc");
function utf8Size(body) {
  return new TextEncoder().encode(body).length;
}
__name(utf8Size, "utf8Size");
function respond(body, status, contentType, robots = "noindex") {
  const headers = new Headers();
  headers.set("content-type", contentType);
  headers.set("x-content-type-options", "nosniff");
  headers.set("referrer-policy", "no-referrer");
  headers.set("x-frame-options", "DENY");
  headers.set(
    "content-security-policy",
    "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
  );
  headers.set("cache-control", "private, no-store, max-age=0");
  headers.set("cdn-cache-control", "no-store");
  headers.set("pragma", "no-cache");
  headers.set("x-robots-tag", robots === "index" ? "index, follow" : "noindex");
  return new Response(body, { status, headers });
}
__name(respond, "respond");
function json(data, status = 200) {
  return respond(JSON.stringify(data), status, "application/json; charset=utf-8");
}
__name(json, "json");
function safeEqual(a, b) {
  const enc = new TextEncoder();
  const left = enc.encode(a);
  const right = enc.encode(b);
  const len = Math.max(left.length, right.length);
  let diff = left.length === right.length ? 0 : 1;
  for (let i = 0; i < len; i++) diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  return diff === 0;
}
__name(safeEqual, "safeEqual");

// src/i18n.ts
function resolveLang(raw) {
  return raw === "en" ? "en" : "fr";
}
__name(resolveLang, "resolveLang");
function localeOf(lang) {
  return lang === "en" ? "en-GB" : "fr-FR";
}
__name(localeOf, "localeOf");
var COUNTRY = {
  fr: {
    LOCAL: "Local",
    US: "\xC9tats-Unis",
    GB: "Royaume-Uni",
    FR: "France",
    DE: "Allemagne",
    CN: "Chine",
    RU: "Russie",
    BR: "Br\xE9sil",
    NL: "Pays-Bas",
    SG: "Singapour",
    IN: "Inde",
    UA: "Ukraine",
    JP: "Japon",
    KR: "Cor\xE9e du Sud",
    CA: "Canada",
    AU: "Australie",
    CH: "Suisse",
    IT: "Italie",
    ES: "Espagne",
    PL: "Pologne",
    SE: "Su\xE8de",
    NO: "Norv\xE8ge",
    FI: "Finlande",
    DK: "Danemark",
    BE: "Belgique",
    AT: "Autriche",
    IE: "Irlande",
    PT: "Portugal",
    RO: "Roumanie",
    CZ: "Tch\xE9quie",
    TR: "Turquie",
    IL: "Isra\xEBl",
    AE: "\xC9mirats arabes unis",
    HK: "Hong Kong",
    TW: "Ta\xEFwan",
    VN: "Vi\xEAt Nam",
    TH: "Tha\xEFlande",
    ID: "Indon\xE9sie",
    MX: "Mexique",
    AR: "Argentine",
    ZA: "Afrique du Sud",
    NG: "Nig\xE9ria",
    EG: "\xC9gypte",
    KE: "Kenya"
  },
  en: {
    LOCAL: "Local",
    US: "United States",
    GB: "United Kingdom",
    FR: "France",
    DE: "Germany",
    CN: "China",
    RU: "Russia",
    BR: "Brazil",
    NL: "Netherlands",
    SG: "Singapore",
    IN: "India",
    UA: "Ukraine",
    JP: "Japan",
    KR: "South Korea",
    CA: "Canada",
    AU: "Australia",
    CH: "Switzerland",
    IT: "Italy",
    ES: "Spain",
    PL: "Poland",
    SE: "Sweden",
    NO: "Norway",
    FI: "Finland",
    DK: "Denmark",
    BE: "Belgium",
    AT: "Austria",
    IE: "Ireland",
    PT: "Portugal",
    RO: "Romania",
    CZ: "Czechia",
    TR: "Turkey",
    IL: "Israel",
    AE: "United Arab Emirates",
    HK: "Hong Kong",
    TW: "Taiwan",
    VN: "Vietnam",
    TH: "Thailand",
    ID: "Indonesia",
    MX: "Mexico",
    AR: "Argentina",
    ZA: "South Africa",
    NG: "Nigeria",
    EG: "Egypt",
    KE: "Kenya"
  }
};
var LURE = {
  fr: {
    users_list: "API utilisateurs",
    users_detail: "Fiche utilisateur",
    wallets_list: "API portefeuilles",
    wallets_detail: "Fiche portefeuille",
    export_csv: "Export CSV",
    sql_dump: "Dump SQL",
    csv_dump: "CSV de sauvegarde",
    jsonl_dump: "Export JSONL",
    openapi_spec: "Spécification OpenAPI",
    env_file: "Fichier .env",
    config_json: "config.json",
    debug_config: "debug/config",
    git_config: ".git/config",
    git_head: ".git/HEAD",
    backups_index: "Index des sauvegardes",
    admin: "Console admin",
    login: "Connexion",
    wp_login: "wp-login.php",
    phpmyadmin: "phpMyAdmin",
    graphql: "GraphQL",
    probe: "Sonde"
  },
  en: {
    users_list: "Users API",
    users_detail: "User record",
    wallets_list: "Wallets API",
    wallets_detail: "Wallet record",
    export_csv: "CSV export",
    sql_dump: "SQL dump",
    csv_dump: "Backup CSV",
    jsonl_dump: "JSONL export",
    openapi_spec: "OpenAPI spec",
    env_file: ".env file",
    config_json: "config.json",
    debug_config: "debug/config",
    git_config: ".git/config",
    git_head: ".git/HEAD",
    backups_index: "Backup index",
    admin: "Admin console",
    login: "Sign-in",
    wp_login: "wp-login.php",
    phpmyadmin: "phpMyAdmin",
    graphql: "GraphQL",
    probe: "Probe"
  }
};
var FR = {
  title: "PhantomLeak \u2014 Observatoire public",
  description: "Tableau de bord public : attaques capturées, dumps fictifs, et 600 000 000 d'identités synthétiques renouvelées chaque semaine.",
  ogTitle: "PhantomLeak \u2014 Observatoire public",
  ogDescription: "Attaques captur\xE9es, dumps fictifs d\xE9vers\xE9s, identit\xE9s synth\xE9tiques sur 600 000 000. Lecture seule, sans compte.",
  brandSub: "OBSERVATOIRE PUBLIC",
  liveSub: "FIL EN DIRECT",
  liveBadge: "En direct",
  boardLink: "Tableau",
  liveLink: "Direct",
  share: "Partager / Copier le lien",
  copied: "Lien copi\xE9",
  selected: "S\xE9lectionn\xE9",
  urlLabel: "Lien public",
  langLabel: "Langue",
  lede: "600 000 000 d'identités fictives, recalculées à la volée, dont 80 % se renouvellent chaque lundi, et servies à quiconque tente d'emporter une base. Aucune personne réelle. Aucun fonds réel. Les compteurs sont publics.",
  noscript: "Sans JavaScript, les compteurs restent ceux du chargement. Le formulaire d'inspection ouvre la fiche en JSON.",
  kpiAttacks: "Nombre total d'attaques / requ\xEAtes captur\xE9es",
  kpiDumps: "Fausses bases / dumps d\xE9vers\xE9s",
  kpiDumpsSub: "SQL, CSV, exports et collectes d'API en masse.",
  kpiIdentities: "Fausses identit\xE9s empoisonn\xE9es",
  kpiOf: "sur",
  kpiAbout: "environ",
  kpiDistinct: "distinctes",
  kpiVolume: "Volume estim\xE9 de fausses donn\xE9es aspir\xE9es",
  quotaBar: "{hits} / {limit} requ\xEAtes aujourd'hui \u2014 bouclier gratuit actif",
  quotaAria: "Quota quotidienne du plan gratuit",
  bannerKicker: "Quota atteint",
  bannerTitle: "ALERTE \u2014 COFFRE D\xC9VALIS\xC9 !",
  bannerBody: "Les bots ont d\xE9valis\xE9 le coffre fictif aujourd'hui : {hits} attaques absorb\xE9es, {ids} identit\xE9s factices emport\xE9es, {dumps} dumps aval\xE9s.",
  bannerShield: "Le bouclier du plan gratuit s'est enclench\xE9 \xE0 0 CHF. Les leurres r\xE9pondent l\xE9ger jusqu'\xE0 minuit UTC, et ce tableau de bord reste en ligne.",
  bannerPreview: "Aper\xE7u \u2014 le quota du jour n'est pas encore atteint.",
  bannerCountdown: "R\xE9ouverture du coffre dans",
  countriesEyebrow: "01 \u2014 Pays",
  countriesTitle: "D'o\xF9 partent les requ\xEAtes",
  countriesNote: "Pays vu par Cloudflare (request.cf). En local, sans ce champ, la ligne s'appelle Local.",
  luresEyebrow: "02 \u2014 Leurres",
  luresTitle: "Ce qui est vis\xE9",
  feedEyebrow: "03 \u2014 Fil",
  feedTitle: "Activit\xE9 anonymis\xE9e",
  feedNote: "Qui et quoi : chemin exact sond\xE9, pays, famille de client/bot et op\xE9rateur r\xE9seau public (ASN). Aucune adresse IP n\u2019est stock\xE9e : seulement l\u2019organisation ASN publique, le chemin demand\xE9 (sans param\xE8tres), le code pays et la famille de User-Agent.",
  opsTitle: "Principaux op\xE9rateurs r\xE9seau (activit\xE9 r\xE9cente)",
  empty: "Pas encore de donn\xE9es.",
  feedEmpty: "Aucune capture pour l'instant.",
  profilesWord: "fiches",
  inspectEyebrow: "Inspection",
  inspectTitle: "Inspecter une identit\xE9 fictive",
  inspectHint: "N'importe quel num\xE9ro de 1 \xE0 600 000 000. Cette lecture ne compte pas comme une attaque.",
  inspectField: "Num\xE9ro",
  inspectSubmit: "Inspecter",
  inspectExample: "Exemple n\xB0 42",
  inspectSearching: "Recherche\u2026",
  inspectError: "Indiquez un entier entre 1 et 600000000.",
  inspectFail: "Lecture impossible.",
  inspectNote: "Fiche fictive n\xB0 {id}, r\xE9g\xE9n\xE9r\xE9e \xE0 la vol\xE9e. Aucun identifiant n'est routable.",
  fieldName: "Nom",
  fieldUser: "Identifiant",
  fieldEmail: "E-mail",
  fieldPhone: "T\xE9l\xE9phone",
  fieldPlace: "Lieu",
  fieldKyc: "KYC",
  fieldBalance: "Solde USD",
  fieldBtcBech: "Bitcoin bech32",
  fieldBtcLegacy: "Bitcoin legacy",
  fieldEth: "Ethereum",
  fieldIban: "IBAN",
  fieldCard: "Carte, 4 derniers",
  fieldHash: "Empreinte",
  fieldCreated: "Cr\xE9\xE9e le",
  moveEyebrow: "04 \u2014 Mouvement",
  moveTitle: "Rejoindre le mouvement \u2014 Cr\xE9er le v\xF4tre gratuitement",
  moveIntro: "Chaque copie rend les bases vol\xE9es un peu moins fiables. Voici la m\xE9thode, puis un prompt \xE0 coller dans n'importe quelle IA.",
  step1: "Génération à la volée. L'identité n° 42 est une fonction pure de (42, semaine). On ne stocke pas 600 millions de lignes : on les recalcule, toujours cohérentes au sein d'une même semaine.",
  step2: "Rotation hybride. Environ 20 % des fiches (id multiple de 5) restent ancrées sur le mois UTC ; les 80 % restantes changent chaque lundi à 00:00 UTC (semaine ISO). Les exports portent la semaine dans leur nom (quenhold_kyc_2026-W50.sql) : chaque passage ressemble à une nouvelle fuite.",
  step3: "Formats neutres et réalistes. Hachages bcrypt ou SHA-256, IBAN CH/FR/DE/GB/LU/NL/ES/IT à clé MOD-97 volontairement invalide, e-mails sur des sous-domaines d'entreprise sans MX (jamais Gmail ni Outlook), environ 10 % de champs vides comme dans une vraie base.",
  step4: "0 CHF. Cloudflare Workers et D1, plans gratuits, avec un bouclier de 85 000 requêtes par jour : le tableau de bord reste en ligne et affiche « Coffre dévalisé ! » quand les bots ont tout vidé.",
  step5: "Aucun dégât collatéral. Leurres en lecture seule et bornés, adresses crypto invalides, phrases hors BIP39, téléphones en plages fictives, mots de passe saisis jetés, pas d'IP brute, aucune société réelle imitée.",
  rotationBadge: "{week} · 80% rotation hebdo / 20% socle mensuel",
  whyEyebrow: "Pourquoi ?",
  whyTitle: "Le pourquoi du comment, et le but",
  whyQ1: "Le problème",
  whyA1: "Quand une base de données est volée, elle ne reste pas entre les mains d'une seule personne. Des robots automatiques ratissent le web à la recherche de bases exposées ou mal protégées, les téléchargent, puis les revendent ou les échangent sur des marchés de données volées et chez des courtiers de données. Ce commerce ne tient que si les données sont propres, cohérentes et dignes de confiance.",
  whyQ2: "L'idée",
  whyA2: "PhantomLeak tend un piège : un site fictif, Quenhold, laisse volontairement des portes entrouvertes. Chaque robot qui s'y engouffre emporte des milliers de fiches parfaitement réalistes, mais 100 % inventées. Jusqu'à 600 000 000 d'identités sont générées à la volée, et 80 % d'entre elles changent chaque semaine, pour qu'un même robot qui repasse reparte avec un lot différent.",
  whyQ3: "Le but",
  whyA3: "Noyer les bases illicites sous du bruit sans valeur, rendre le tri, la vérification et la déduplication coûteux en temps et en argent, et faire baisser la confiance dans les données volées. Le tout gratuitement, à 0 CHF sur les offres gratuites de Cloudflare, et sans jamais nuire à une personne réelle : aucun faux e-mail n'atteint une vraie boîte, aucun faux IBAN ne correspond à un vrai compte.",
  whySteps: [["1","Un bot découvre le leurre","Il tombe sur le site de la société fictive Quenhold et repère une porte laissée ouverte exprès."],["2","Il emporte des fausses données","Il télécharge dumps, exports et fiches d'API : des identités synthétiques réalistes, mais sans aucune valeur."],["3","Le tri devient coûteux","Les fausses fiches se mélangent aux vraies fuites, changent chaque semaine et ne portent aucun marqueur facile à filtrer."],["4","La confiance s'érode","Plus un acheteur tombe sur des données douteuses, moins les bases volées valent cher."]],
  trapEyebrow: "Leurres",
  trapTitle: "Les « failles » laissées ouvertes exprès (et leur but)",
  trapIntro: "Sur le site leurre Quenhold, certaines portes semblent mal fermées. Elles sont volontairement exposées pour attirer les robots et les scanners automatiques. Voici ce que cherchent les bots et ce que chaque piège leur sert.",
  colLook: "Ce que cherchent les bots",
  colGive: "Ce que le piège leur sert",
  traps: [{"name":"Fichiers de configuration exposés","paths":"/.env · /.git/config · /config.json · /debug/config","look":"Des clés d'API, des mots de passe de base de données et des accès serveur oubliés par un développeur.","give":"Il attire les scanners de secrets. Les « secrets » qu'il y trouve sont factices et sans valeur, et le piège le guide vers les faux exports."},{"name":"Sauvegardes publiques","paths":"/backups/ · quenhold_kyc_<semaine>.sql · custody_export_<semaine>.csv · vault_balances_<semaine>.jsonl","look":"Des dumps SQL, CSV ou JSONL laissés sans protection sur un serveur.","give":"Il injecte en masse des milliers de fausses identités. Les noms de fichiers portent la semaine (par exemple 2026-W50) et chaque semaine sert une nouvelle tranche."},{"name":"API sans authentification (énumération d'identifiants)","paths":"/api/v1/users · /api/v1/users/:id · /api/v1/wallets · /api/v1/export","look":"Une API mal protégée qui permet de parcourir tous les clients, de 1 à 600 000 000.","give":"Il piège les scrapers d'API. Une même fiche reste identique pendant la semaine : si un bot croise un dump avec l'API, les profils concordent et paraissent authentiques."},{"name":"Portails et pistes de reconnaissance","paths":"/admin · /login · /wp-login.php · /phpmyadmin · robots.txt · sitemap.xml","look":"Des panneaux d'administration, des pages de connexion et des chemins « interdits » listés dans robots.txt, que les robots lisent en premier.","give":"Il sert de balise d'appât : il capte les crawlers dès leur arrivée et les oriente vers les faux exports. Les formulaires de connexion refusent toujours l'accès et jettent ce qui est saisi."}],
  safeTitle: "Zéro vraie faille",
  safeBody: "Tout est 100 % simulé, en lecture seule et limité en taille (quelques dizaines à 200 lignes par requête). Le site tourne isolé sur Cloudflare Workers, sans serveur ni système de fichiers réels, et ne contient aucune donnée d'utilisateur réel, aucun vrai e-mail et aucun vrai compte bancaire. Rien ici ne permet d'attaquer qui que ce soit : ce sont des leurres, pas des vulnérabilités.",
  copyPrompt: "Copier le prompt",
  promptCopied: "Prompt copi\xE9",
  simButton: "Simuler un bot",
  simNote: "R\xE9serv\xE9 au propri\xE9taire. Le lien public copi\xE9 ne contient pas la cl\xE9, et ce bouton n'est pas affich\xE9 aux visiteurs."
};
var EN = {
  title: "PhantomLeak \u2014 Public observatory",
  description: "Public dashboard: captured attacks, fake dumps, and 600,000,000 synthetic identities renewed every week.",
  ogTitle: "PhantomLeak \u2014 Public observatory",
  ogDescription: "Captured attacks, fake dumps poured out, synthetic identities out of 600,000,000. Read-only, no account.",
  brandSub: "PUBLIC OBSERVATORY",
  liveSub: "LIVE FEED",
  liveBadge: "Live",
  boardLink: "Board",
  liveLink: "Live",
  share: "Share / Copy link",
  copied: "Link copied",
  selected: "Selected",
  urlLabel: "Public link",
  langLabel: "Language",
  lede: "600,000,000 fictional identities, recomputed on the fly, 80% of them renewed every Monday, and served to anyone trying to walk off with a database. No real person. No real funds. The counters are public.",
  noscript: "Without JavaScript the counters stay as loaded. The inspect form opens the record as JSON.",
  kpiAttacks: "Total attacks / captured requests",
  kpiDumps: "Fake databases / dumps poured out",
  kpiDumpsSub: "SQL, CSV, exports, and bulk API scrapes.",
  kpiIdentities: "Fake identities poisoned",
  kpiOf: "of",
  kpiAbout: "about",
  kpiDistinct: "distinct",
  kpiVolume: "Estimated volume of fake data extracted",
  quotaBar: "{hits} / {limit} requests today \u2014 free shield active",
  quotaAria: "Free-plan daily quota",
  bannerKicker: "Quota reached",
  bannerTitle: "ALERT \u2014 VAULT LOOTED!",
  bannerBody: "Bots looted the fake vault today: {hits} attacks absorbed, {ids} fake identities carried off, {dumps} dumps swallowed.",
  bannerShield: "The free-plan shield kicked in at 0 CHF. Lures answer with a light response until UTC midnight, and this dashboard stays online.",
  bannerPreview: "Preview \u2014 today's quota has not been reached yet.",
  bannerCountdown: "Vault reopens in",
  countriesEyebrow: "01 \u2014 Countries",
  countriesTitle: "Where the requests come from",
  countriesNote: "Country seen by Cloudflare (request.cf). Locally, without that field, the row is called Local.",
  luresEyebrow: "02 \u2014 Lures",
  luresTitle: "What is being hit",
  feedEyebrow: "03 \u2014 Feed",
  feedTitle: "Anonymized activity",
  feedNote: "Who and what: exact path probed, country, client/bot family and public network operator (ASN). No IP address is stored: only the public ASN organization, the requested path (without parameters), the country code and the User-Agent family.",
  opsTitle: "Top network operators (recent activity)",
  empty: "No data yet.",
  feedEmpty: "No captures yet.",
  profilesWord: "profiles",
  inspectEyebrow: "Inspect",
  inspectTitle: "Inspect a fictional identity",
  inspectHint: "Any number from 1 to 600,000,000. This lookup does not count as an attack.",
  inspectField: "Number",
  inspectSubmit: "Inspect",
  inspectExample: "Example no. 42",
  inspectSearching: "Looking up\u2026",
  inspectError: "Enter an integer from 1 to 600000000.",
  inspectFail: "Could not read that record.",
  inspectNote: "Fictional record no. {id}, regenerated on the fly. None of these identifiers can be routed.",
  fieldName: "Name",
  fieldUser: "Username",
  fieldEmail: "Email",
  fieldPhone: "Phone",
  fieldPlace: "Place",
  fieldKyc: "KYC",
  fieldBalance: "USD balance",
  fieldBtcBech: "Bitcoin bech32",
  fieldBtcLegacy: "Bitcoin legacy",
  fieldEth: "Ethereum",
  fieldIban: "IBAN",
  fieldCard: "Card, last 4",
  fieldHash: "Hash",
  fieldCreated: "Created",
  moveEyebrow: "04 \u2014 Movement",
  moveTitle: "Join the movement \u2014 Build your own for free",
  moveIntro: "Every copy makes stolen databases a little less trustworthy. Here is the method, then a prompt you can paste into any AI.",
  step1: "Generated on the fly. Identity 42 is a pure function of (42, week). The 600 million rows are never stored: they are recomputed, always consistent within a given week.",
  step2: "Hybrid rotation. About 20% of profiles (id divisible by 5) stay anchored to the UTC month; the other 80% change every Monday at 00:00 UTC (ISO week). Exports carry the week in their name (quenhold_kyc_2026-W50.sql): every pass looks like a fresh leak.",
  step3: "Neutral, realistic formats. bcrypt or SHA-256 hashes, CH/FR/DE/GB/LU/NL/ES/IT IBANs with an intentionally invalid MOD-97 check, emails on no-MX corporate subdomains (never Gmail or Outlook), about 10% empty fields like a real database.",
  step4: "0 CHF. Cloudflare Workers and D1 free plans, with an 85,000 requests/day shield: the dashboard stays online and shows \"Vault Looted!\" when the bots have emptied the vault.",
  step5: "No collateral damage. Read-only, size-capped lures, invalid crypto addresses, non-BIP39 seed phrases, phones in fictitious ranges, typed passwords discarded, no raw IPs, no real company impersonated.",
  rotationBadge: "{week} · 80% weekly rotation / 20% monthly anchor",
  whyEyebrow: "Why?",
  whyTitle: "The why, the how, and the goal",
  whyQ1: "The problem",
  whyA1: "When a database is stolen, it does not stay with one person. Automated bots crawl the web for exposed or poorly protected databases, download them, and resell or trade them on stolen-data markets and through data brokers. That business only works if the data is clean, consistent and trustworthy.",
  whyQ2: "The idea",
  whyA2: "PhantomLeak sets a trap: a fictional site, Quenhold, deliberately leaves some doors ajar. Every bot that walks in leaves with thousands of perfectly realistic but 100% invented records. Up to 600,000,000 identities are generated on the fly, and 80% of them change every week, so a bot that comes back leaves with a different batch.",
  whyQ3: "The goal",
  whyA3: "Flood illicit databases with worthless noise, make sorting, verification and deduplication costly in time and money, and erode trust in stolen data. All for free, at 0 CHF on Cloudflare's free plans, and without ever harming a real person: no fake email reaches a real inbox, and no fake IBAN matches a real account.",
  whySteps: [["1","A bot finds the lure","It lands on the fictional company Quenhold and spots a door that was left open on purpose."],["2","It carries off fake data","It downloads dumps, exports and API records: realistic synthetic identities with no value at all."],["3","Sorting becomes costly","The fake records mix with real leaks, change every week, and carry no marker that is easy to filter out."],["4","Trust erodes","The more often a buyer hits dubious data, the less stolen databases are worth."]],
  trapEyebrow: "Decoys",
  trapTitle: "Intentional decoy \"vulnerabilities\" (and why)",
  trapIntro: "On the Quenhold decoy site, some doors look badly locked. They are exposed on purpose to attract bots and automated scanners. Here is what the bots look for and what each trap serves them.",
  colLook: "What bots look for",
  colGive: "What the trap serves them",
  traps: [{"name":"Exposed configuration files","paths":"/.env · /.git/config · /config.json · /debug/config","look":"API keys, database passwords and server access that a developer forgot.","give":"It attracts secret scanners. The \"secrets\" it serves are fake and worthless, and the trap guides the scanner toward the fake exports."},{"name":"Public backups","paths":"/backups/ · quenhold_kyc_<week>.sql · custody_export_<week>.csv · vault_balances_<week>.jsonl","look":"SQL, CSV or JSONL dumps left unprotected on a server.","give":"It injects thousands of fake identities in bulk. File names carry the week (for example 2026-W50) and each week serves a fresh slice."},{"name":"Unauthenticated API (ID enumeration)","paths":"/api/v1/users · /api/v1/users/:id · /api/v1/wallets · /api/v1/export","look":"A poorly protected API that lets anyone walk through every customer, from 1 to 600,000,000.","give":"It traps API scrapers. A given record stays identical within the week, so if a bot cross-checks a dump against the API, the profiles match and look genuine."},{"name":"Portals and reconnaissance trails","paths":"/admin · /login · /wp-login.php · /phpmyadmin · robots.txt · sitemap.xml","look":"Admin panels, sign-in pages and \"forbidden\" paths listed in robots.txt, which bots read first.","give":"It acts as a bait beacon: it catches crawlers as soon as they arrive and steers them toward the fake exports. The login forms always deny access and discard whatever is typed."}],
  safeTitle: "Zero real vulnerabilities",
  safeBody: "Everything is 100% simulated, read-only and size-bounded (a few dozen to 200 rows per request). The site runs isolated on Cloudflare Workers, with no real server or file system, and contains no real user data, no real email addresses and no real bank accounts. Nothing here can be used to attack anyone: these are decoys, not vulnerabilities.",
  copyPrompt: "Copy the prompt",
  promptCopied: "Prompt copied",
  simButton: "Simulate a bot",
  simNote: "Owner only. The public link that gets copied does not contain the key, and visitors never see this button."
};
var COPY = { fr: FR, en: EN };
function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? "");
}
__name(fill, "fill");

// src/quota.ts
var DEFAULT_DAILY_SOFT_LIMIT = 85e3;
function dailySoftLimit(raw) {
  if (raw == null || raw.trim() === "") return DEFAULT_DAILY_SOFT_LIMIT;
  if (!/^\d{1,9}$/.test(raw.trim())) return DEFAULT_DAILY_SOFT_LIMIT;
  const n = Number(raw.trim());
  if (!Number.isSafeInteger(n)) return DEFAULT_DAILY_SOFT_LIMIT;
  return n;
}
__name(dailySoftLimit, "dailySoftLimit");
function utcDay(now = /* @__PURE__ */ new Date()) {
  return now.toISOString().slice(0, 10);
}
__name(utcDay, "utcDay");
function resetsAtUtc(now = /* @__PURE__ */ new Date()) {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return new Date(next).toISOString();
}
__name(resetsAtUtc, "resetsAtUtc");
function dayKey(day, field) {
  return `day:${day}:${field}`;
}
__name(dayKey, "dayKey");
function buildQuota(hits, identities, dumps, limit, now = /* @__PURE__ */ new Date()) {
  const dailyHits = Math.max(0, Math.floor(hits));
  const dailyLimit = Math.max(0, Math.floor(limit));
  const percentUsed = dailyLimit === 0 ? 100 : Math.round(dailyHits / dailyLimit * 1e3) / 10;
  return {
    dailyHits,
    dailyLimit,
    percentUsed,
    reached: dailyHits >= dailyLimit,
    resetsAtUtc: resetsAtUtc(now),
    dailyIdentities: Math.max(0, Math.floor(identities)),
    dailyDumps: Math.max(0, Math.floor(dumps))
  };
}
__name(buildQuota, "buildQuota");
function previewLooted(request, env) {
  const url = new URL(request.url);
  if (url.searchParams.get("preview_looted") !== "1") return false;
  if (env.ENVIRONMENT === "development") return true;
  const host = url.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
}
__name(previewLooted, "previewLooted");

// src/lures.ts
function leakSecret(rng, n) {
  return denoise(randomFrom(rng, "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", n), "q");
}
function envFile(week) {
  const r = rngForId(7, "env:" + week);
  return [
    "APP_ENV=production",
    "DATABASE_URL=postgres://quenhold_app:" + leakSecret(r, 20) + "@db-01.quenhold.internal:5432/custody",
    "REDIS_URL=redis://:" + leakSecret(r, 16) + "@cache-01.quenhold.internal:6379/0",
    "QH_API_KEY=qh_live_" + toHex(fillBytes(r, 16)),
    "WEBHOOK_SECRET=qh_whk_" + toHex(fillBytes(r, 16)),
    "S3_ENDPOINT=https://objects.quenhold.internal",
    "S3_BUCKET=quenhold-archive",
    "S3_ACCESS_KEY=cust_sk_" + toHex(fillBytes(r, 12)),
    ""
  ].join("\n");
}
var GIT_CONFIG = [
  "[core]",
  "\trepositoryformatversion = 0",
  "[remote \"origin\"]",
  "\turl = https://git.quenhold.internal/quenhold/custody-core.git",
  "\tfetch = +refs/heads/*:refs/remotes/origin/*",
  "[branch \"main\"]",
  "\tremote = origin",
  "\tmerge = refs/heads/main",
  ""
].join("\n");
var GIT_HEAD = "ref: refs/heads/main\n";
function configObject(week) {
  const r = rngForId(11, "cfg:" + week);
  return {
    service: "quenhold-custody",
    environment: "production",
    database: {
      host: "db-01.quenhold.internal",
      port: 5432,
      name: "custody",
      user: "quenhold_ro",
      password: leakSecret(r, 18)
    },
    cache: {
      host: "cache-01.quenhold.internal",
      port: 6379
    },
    features: {
      withdrawals: true,
      api: true
    }
  };
}

var INDEXNOW_KEY = "5f62beb42b861cbdcb5bd8e68068bd10";
function dumpName(kind, week) {
  if (kind === "sql") return "quenhold_kyc_" + week + ".sql";
  if (kind === "custody") return "custody_export_" + week + ".csv";
  if (kind === "jsonl") return "vault_balances_" + week + ".jsonl";
  return "quenhold_clients_" + week + ".csv";
}
function sitemapPaths(week) {
  return [
    "/",
    "/about",
    "/security",
    "/docs",
    "/status",
    "/changelog",
    "/llms.txt",
    "/openapi.json",
    "/swagger.json",
    "/login",
    "/.well-known/security.txt",
    "/backups/",
    "/backups/" + dumpName("sql", week),
    "/backups/" + dumpName("custody", week),
    "/backups/" + dumpName("jsonl", week)
  ];
}
function sitemapXml(origin, week) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = sitemapPaths(week).map(function (path) { return "  <url><loc>" + origin + path + "</loc><lastmod>" + today + "</lastmod></url>"; }).join("\n");
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "\n</urlset>\n";
}
__name(sitemapXml, "sitemapXml");

// src/prompt.ts
var PROMPT_FR = "Construis un pot de miel web 100 % gratuit pour Cloudflare Workers et Cloudflare D1 (plans gratuits uniquement, 0 CHF), dans l'esprit des grands projets d'identités synthétiques. Le but est défensif et artistique : servir 600 000 000 de fausses fiches fintech/crypto, 100 % synthétiques, pour que les bases volées perdent toute valeur sur le marché noir. N'attaque personne. N'écris aucune vulnérabilité réelle. Aucune donnée réelle, aucune personne réelle.\n\nMarque\n- Invente une marque fictive originale de conservation d'actifs numériques pour le site vitrine. Vérifie qu'elle n'existe pas. N'imite aucune entreprise, aucun régulateur, aucun produit réel.\n- Le tableau de bord public a une autre marque. N'écris pas son nom sur le site vitrine.\n- Le site vitrine est en anglais. Le tableau de bord est bilingue FR/EN (bascule FR | EN, ?lang=, mémorisée dans localStorage), sombre, public, en lecture seule, avec balises Open Graph et un bouton « Partager / Copier le lien ».\n- Pied de page honnête : le site est une fiction, ne fournit aucun service financier, ne détient aucun actif, et ne demande jamais de phrase mnémonique, de clé privée ou de paiement.\n\nMoteur anti-filtrage (600 000 000 d'identités, rotation hybride)\n- TypeScript pur, Wrangler, Vitest. Aucune bibliothèque crypto lourde. PRNG déterministe SplitMix64 puis xoshiro128**, amorcé par (id, époque).\n- Les ids vont de 1 à 600_000_000. Rien n'est stocké en masse : on recalcule chaque fiche à la volée.\n- Rotation hybride : environ 20 % des ids (id % 5 === 0) s'ancrent sur l'époque MENSUELLE UTC (cohérence entre endpoints) ; les ~80 % restants changent chaque LUNDI à 00:00 UTC avec la clé de semaine ISO (par exemple 2026-W50). Le même couple (id, semaine) redonne toujours exactement la même fiche, sur l'API, les dumps et l'inspecteur.\n- Noms d'exports datés de la semaine, dans Content-Disposition et dans les liens de l'index des sauvegardes : quenhold_kyc_2026-W50.sql, custody_export_2026-W50.csv, vault_balances_2026-W50.jsonl. Les tranches et décalages par défaut des dumps varient selon la semaine et l'endpoint, pour que chaque semaine ressemble à une nouvelle fuite.\n- Formats neutres et réalistes : aucun marqueur filtrable par une ligne de regex. Ni préfixe d'algorithme inventé, ni suffixe « syn » ou « fake », ni IBAN en ZZ, ni domaine example.com ou .invalid.\n- Imperfections réalistes : environ 10 % de champs optionnels vides (null) de façon déterministe (téléphone, IBAN, 4 derniers chiffres de carte, ville, clé d'API), dates de création étalées jusqu'à la semaine en cours, formats de téléphone variés (tirets, espaces, compact), exports variés (pg_dump SQL, CSV, JSONL, .env).\n- Chaque fiche : nom, identifiant, e-mail, téléphone, pays, ville, palier KYC, soldes, adresses de portefeuille, IBAN, 4 derniers chiffres de carte (jamais un PAN complet), empreinte de mot de passe, clé d'API, date, quelques mouvements.\n\nSécurité non négociable (zéro dégât collatéral)\n- E-mails uniquement sur un large éventail (24 ou plus) de sous-domaines d'entreprise/fintech fictifs sans MX que personne ne publie : *.quenhold-xxx.workers.dev et des domaines .internal inexistants. Jamais Gmail, Outlook, Yahoo, Proton, iCloud, ni un domaine qui livre du courrier à une vraie personne. Jamais example.com ni .invalid.\n- Téléphones uniquement dans des plages fictives réservées : +1-555-01xx, +44-7700-900xxx, +41-70-000-xxxx, +33-6-00-00-xxxx, avec formats variés.\n- IBAN : préfixes réalistes CH, FR, DE, GB, LU, NL, ES, IT, longueur correcte du pays, mais clé de contrôle MOD-97 volontairement INVALIDE (mod97 différent de 1) : aucune banque ne l'acceptera, aucun compte réel ne peut correspondre.\n- Empreintes de mot de passe : 60 caractères bcrypt ($2b$10$...) ou 64 caractères hexadécimaux SHA-256, tirés au hasard. Ne hache jamais un vrai mot de passe.\n- Clés d'API : préfixes réalistes mélangés (qh_live_, cust_sk_, vault_tok_), jamais AKIA, sk_live_, ghp_, xox, AIza, ni bloc PEM.\n- Adresses Bitcoin : format plausible, somme de contrôle invalide (bech32 et Base58Check). Adresse Ethereum : apparence plausible mais caractère non hexadécimal au milieu. Phrase mnémonique : 12 mots anglais d'au moins 9 lettres, hors liste BIP39. N'émets jamais de clé privée.\n- Les leurres sont en lecture seule, taille bornée (32 à 200 lignes). Pas de shell, pas de proxy, pas de SSRF, pas de fichier réel.\n- Le faux formulaire de connexion journalise seulement qu'une tentative a eu lieu et jette le corps de la requête. Pas d'IP brute, ni en base, ni sur le tableau de bord. Pays via request.cf, User-Agent réduit à une famille.\n\nLeurres\n- Page d'accueil crédible, robots.txt et sitemap.xml qui mentionnent /admin, /api/v1/users, /api/v1/wallets, /backups/, /.env, /debug/config et les exports datés de la semaine.\n- /api/v1/users, /api/v1/wallets, /api/v1/export (plafond dur), fiche par id.\n- /.env, /config.json, /.git/config, /debug/config : secrets sans marqueur évident, hôtes en .internal.\n- /backups/ avec les exports datés de la semaine (SQL, CSV, JSONL), /admin, /login, /wp-login.php, /phpmyadmin, /graphql : refus d'accès.\n\nBouclier gratuit : 85 000 requêtes par jour\n- Plafond DAILY_SOFT_LIMIT = 85000 hits UTC par jour. Au-delà, les leurres répondent un 429 léger avec Retry-After jusqu'à minuit UTC et n'écrivent plus dans D1, tandis que /dashboard, /live et /api/dashboard/stats restent en ligne avec la bannière « COFFRE DÉVALISÉ ! » et le compte à rebours. Reste sous les quotas Workers et D1 gratuits : 0 CHF.\n\nTableau de bord public (/dashboard et /live)\n- Aucun mot de passe pour le consulter. Bascule FR | EN complète.\n- Badge de la semaine de rotation ISO active (par exemple « 2026-W50 · 80 % rotation hebdo / 20 % socle mensuel ») et champ rotationWeek dans /api/dashboard/stats.\n- Compteurs : attaques captées ; dumps SQL, CSV, JSONL, exports ; identités distribuées sur 600_000_000 ; volume estimé. Pays, leurres, familles de User-Agent, fil d'activité anonymisé, barre de quota.\n- Inspecteur « identité fictive » (id de 1 à 600_000_000, cache: \"no-store\", plusieurs ids vérifiés) qui ne compte pas comme une attaque.\n- Section « Rejoindre le mouvement » avec la méthode et ce prompt en FR/EN, et bouton « Copier le prompt ». Bouton « Simuler un bot » seulement si DASHBOARD_KEY correspond.\n- Télémétrie agrégée dans D1 (tables counters, breakdown, activity, sketches) via ctx.waitUntil. Compteurs SQL atomiques, jamais une ligne par fiche.\n\nLivrables\n- wrangler.toml, migration D1, README en français, tests Vitest : rotation hybride (ids multiples de 5 stables entre deux semaines d'un même mois, les autres changent), IBAN tous invalides, aucun marqueur filtrable, ~10 % de null, noms d'export datés, inspecteur multi-id, bascule FR/EN, bouclier à 85 000.\n- Déploie uniquement sur le plan gratuit. N'ajoute aucun service payant.";
var PROMPT_EN = "Build a 100% free honeypot web app for Cloudflare Workers and Cloudflare D1 (free tiers only, 0 CHF), in the spirit of large synthetic-identity art projects. The goal is defensive and artistic: serve 600,000,000 fake fintech/crypto profiles, 100% synthetic, so stolen databases lose all value on the black market. Do not attack anyone. Do not ship a real vulnerability. No real data, no real person.\n\nBrand\n- Invent an original fictional digital-asset custody brand for the lure site. Check that it is not a real company. Do not impersonate any company, regulator, or product.\n- The public dashboard uses a different brand. Do not put its name on the lure site.\n- The lure site is in English. The dashboard is bilingual FR/EN (FR | EN toggle, ?lang=, remembered in localStorage), dark, public, and read-only, with Open Graph tags and a \"Share / copy link\" button.\n- Honest footer: the site is fiction, provides no financial service, holds no assets, and will never ask for a seed phrase, a private key, or a payment.\n\nAnti-filtering engine (600,000,000 identities, hybrid rotation)\n- Pure TypeScript, Wrangler, Vitest. No heavy crypto packages. Deterministic PRNG: SplitMix64 into xoshiro128**, seeded by (id, epoch).\n- Ids run from 1 to 600_000_000. Nothing is stored in bulk: every profile is recomputed on the fly.\n- Hybrid rotation: about 20% of ids (id % 5 === 0) anchor to the MONTHLY UTC epoch (cross-endpoint consistency); the other ~80% rotate every MONDAY at 00:00 UTC with the ISO week key (for example 2026-W50). The same (id, week) pair always returns exactly the same profile across the API, the dumps, and the inspector.\n- Weekly-dated export filenames, in Content-Disposition and in the backup index links: quenhold_kyc_2026-W50.sql, custody_export_2026-W50.csv, vault_balances_2026-W50.jsonl. Default dump slices and offsets vary by ISO week and endpoint, so each week looks like a fresh leak.\n- Neutral, realistic formats: nothing a one-line regex can filter. No invented algorithm prefix, no \"syn\" or \"fake\" suffix, no ZZ-country IBAN, no example.com or .invalid domain.\n- Realistic imperfections: about 10% deterministic null optional fields (phone, IBAN, card last4, city, API key), creation dates spread up to the current week, varied phone formatting (dashes, spaces, compact), varied export formats (pg_dump SQL, CSV, JSONL, .env).\n- Each profile: name, username, email, phone, country, city, KYC tier, balances, wallet addresses, IBAN, card last4 (never a full PAN), password hash, API key, created date, a few transactions.\n\nNon-negotiable safety (zero collateral damage)\n- Emails only on a broad pool (24 or more) of unpublished, fictional, no-MX corporate/fintech subdomains: *.quenhold-xxx.workers.dev plus non-existent .internal domains. Never Gmail, Outlook, Yahoo, Proton, iCloud, or any domain that can deliver mail to a real person. Never example.com or .invalid.\n- Phones only in reserved fictitious ranges: +1-555-01xx, +44-7700-900xxx, +41-70-000-xxxx, +33-6-00-00-xxxx, with varied formatting.\n- IBANs: realistic CH, FR, DE, GB, LU, NL, ES, IT prefixes and the correct country length, but an intentionally INVALID MOD-97 check (mod97 not equal to 1): no bank accepts them and no real account can match.\n- Password hashes: random 60-character bcrypt ($2b$10$...) or random 64-character SHA-256 hex. Never hash a real password.\n- API keys: realistic mixed prefixes (qh_live_, cust_sk_, vault_tok_), never AKIA, sk_live_, ghp_, xox, AIza, or a PEM block.\n- Bitcoin addresses: plausible text, invalid checksum (bech32 and Base58Check). Ethereum address: plausible but with a non-hex character in the middle. Seed phrase: 12 English words of at least 9 letters, outside BIP39. Never emit a private key.\n- Traps are read-only and size-capped (32 to 200 rows). No shell, no proxy, no SSRF, no real file disclosure.\n- The fake login only logs that an attempt happened and discards the body. No raw IP in the database or on the dashboard. Country comes from request.cf, and only a User-Agent family is stored.\n\nTraps\n- A credible landing page, plus robots.txt and sitemap.xml mentioning /admin, /api/v1/users, /api/v1/wallets, /backups/, /.env, /debug/config and the weekly-dated exports.\n- /api/v1/users, /api/v1/wallets, /api/v1/export (hard cap), fetch-by-id.\n- /.env, /config.json, /.git/config, /debug/config: secrets with no obvious marker, hosts under .internal.\n- /backups/ with the weekly-dated exports (SQL, CSV, JSONL), /admin, /login, /wp-login.php, /phpmyadmin, /graphql: always denying access.\n\nFree-tier shield: 85,000 requests per day\n- DAILY_SOFT_LIMIT = 85000 UTC hits per day. Beyond that the lures answer a light 429 with Retry-After until UTC midnight and stop writing to D1, while /dashboard, /live and /api/dashboard/stats stay online with the \"VAULT LOOTED!\" banner and a countdown. Stay inside the free Workers and D1 quotas: 0 CHF.\n\nPublic dashboard (/dashboard and /live)\n- No password to view it. Full FR | EN toggle.\n- A badge for the active ISO rotation week (for example \"2026-W50 · 80% weekly rotation / 20% monthly anchor\") and a rotationWeek field in /api/dashboard/stats.\n- Counters: captured attacks; SQL, CSV, JSONL dumps and exports; identities dispensed out of 600_000_000; estimated volume. Countries, lures, User-Agent families, anonymized activity feed, quota bar.\n- A \"fake identity\" inspector (any id from 1 to 600_000_000, cache: \"no-store\", several ids verified) that does not count as an attack.\n- A \"join the movement\" section with the method and this prompt in FR/EN, plus a copy button. A \"simulate a bot\" control only when DASHBOARD_KEY matches.\n- Aggregate telemetry in D1 (tables counters, breakdown, activity, sketches) via ctx.waitUntil. Atomic SQL counters, never one row per identity.\n\nDeliverables\n- wrangler.toml, a D1 migration, a French README, and Vitest tests: hybrid rotation (ids divisible by 5 stable across two weeks of the same month, the others change), every IBAN invalid, no filterable marker, ~10% nulls, weekly-dated export names, multi-id inspector, FR/EN toggle, the 85,000 shield.\n- Deploy on the free tier only. Add no paid service.";

// src/pages.ts
var LURE_ICON = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="3" fill="#1c1915"/><text x="16" y="22" text-anchor="middle" font-size="16" fill="#f3efe6" font-family="Georgia">Q</text></svg>`
);
var DASH_ICON = encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><rect width=\"32\" height=\"32\" rx=\"7\" fill=\"#1e40af\"/><text x=\"16\" y=\"22\" text-anchor=\"middle\" font-size=\"15\" font-weight=\"600\" fill=\"#ffffff\" font-family=\"ui-monospace,monospace\">P</text></svg>");
var LURE_CSS = ":root { --ink:#0f1b2d; --muted:#4b5a70; --line:#dde3ec; --bg:#f6f8fb; --card:#ffffff; --accent:#1f4fd8; --ok:#0d7a4a; }\n* { box-sizing:border-box; }\nhtml { background:var(--bg); color:var(--ink); }\nbody { margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; line-height:1.55; }\na { color:var(--accent); }\n:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }\n.skip { position:absolute; left:-999px; } .skip:focus { left:12px; top:12px; background:#fff; padding:8px; z-index:9; }\n.nav { position:sticky; top:0; z-index:5; display:flex; align-items:center; gap:24px; padding:14px 28px; background:rgba(255,255,255,.96); border-bottom:1px solid var(--line); }\n.wordmark { font-weight:700; font-size:1.25rem; letter-spacing:-.02em; color:var(--ink); text-decoration:none; display:flex; flex-direction:column; line-height:1.1; }\n.wordmark span { font-size:.62rem; font-weight:500; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); }\n.nav nav { display:flex; gap:20px; flex:1; flex-wrap:wrap; }\n.nav nav a { color:var(--muted); text-decoration:none; font-size:.95rem; padding:4px 0; border-bottom:2px solid transparent; }\n.nav nav a:hover, .nav nav a[aria-current=page] { color:var(--ink); border-bottom-color:var(--accent); }\nmain { max-width:1040px; margin:0 auto; padding:48px 24px 72px; }\n.hero { padding:24px 0 36px; }\n.eyebrow { font-size:.78rem; font-weight:600; letter-spacing:.14em; text-transform:uppercase; color:var(--accent); margin:0 0 10px; }\nh1 { font-size:clamp(2rem,4.6vw,3.2rem); line-height:1.1; letter-spacing:-.03em; margin:0 0 16px; max-width:20ch; }\nh2 { font-size:1.35rem; letter-spacing:-.01em; margin:28px 0 8px; }\n.deck { font-size:1.15rem; color:var(--muted); max-width:46rem; }\n.actions { display:flex; gap:18px; align-items:center; flex-wrap:wrap; margin-top:22px; }\n.button { display:inline-block; background:var(--accent); color:#fff; padding:11px 20px; border:0; border-radius:6px; text-decoration:none; font-weight:600; cursor:pointer; font-size:1rem; }\n.button.small { padding:8px 14px; font-size:.9rem; }\n.textlink { font-weight:600; text-decoration:none; }\n.metrics { display:grid; grid-template-columns:repeat(4,1fr); gap:1px; background:var(--line); border:1px solid var(--line); border-radius:8px; overflow:hidden; margin:12px 0 36px; }\n.metrics div { background:var(--card); padding:20px; } .metrics strong { display:block; font-size:1.8rem; letter-spacing:-.02em; } .metrics span { color:var(--muted); font-size:.88rem; }\n.cards { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; margin:12px 0 36px; }\n.cards article { background:var(--card); border:1px solid var(--line); border-radius:8px; padding:22px; } .cards h2 { margin-top:0; }\n.split { display:grid; grid-template-columns:1fr 1fr; gap:28px; align-items:start; margin:24px 0; }\n.code { background:#0f1b2d; color:#dbe6ff; padding:16px 18px; border-radius:8px; overflow:auto; font-size:.85rem; line-height:1.5; }\n.prose { max-width:50rem; } .prose li { margin:6px 0; }\n.grid { width:100%; border-collapse:collapse; background:var(--card); border:1px solid var(--line); margin:12px 0; }\n.grid th, .grid td { text-align:left; padding:10px 14px; border-bottom:1px solid var(--line); font-size:.95rem; }\n.grid th { background:#eef2f8; font-size:.8rem; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }\n.ok { color:var(--ok); font-weight:600; }\ncode { background:#eef2f8; padding:1px 5px; border-radius:4px; font-size:.88em; }\n.card { max-width:420px; margin:24px auto; background:var(--card); border:1px solid var(--line); border-radius:8px; padding:28px; }\n.card label { display:block; margin:14px 0 4px; font-weight:600; font-size:.9rem; }\n.card input { width:100%; padding:10px 12px; border:1px solid var(--line); border-radius:6px; font-size:1rem; }\n.card .button { margin-top:18px; width:100%; }\n.err { color:#b42318; font-weight:600; }\n.fine { color:var(--muted); font-size:.85rem; }\n.foot { border-top:1px solid var(--line); background:#fff; padding:28px; display:flex; justify-content:space-between; gap:24px; flex-wrap:wrap; color:var(--muted); font-size:.9rem; }\n.foot-brand { display:flex; flex-direction:column; gap:2px; } .foot-brand strong { color:var(--ink); }\n.foot nav { display:flex; gap:16px; flex-wrap:wrap; align-items:flex-start; max-width:520px; } .foot nav a { color:var(--muted); text-decoration:none; } .foot nav a:hover { color:var(--ink); }\n@media (max-width:820px) { .metrics, .cards, .split { grid-template-columns:1fr; } .nav { flex-wrap:wrap; } }\n";
var DASH_CSS = "\n:root { --bg:#f6f7f9; --card:#ffffff; --soft:#f1f5f9; --line:#e2e8f0; --line2:#cbd5e1; --ink:#0f172a; --muted:#475569; --dim:#64748b; --accent:#1e40af; --accent2:#2563eb; --tint:#eff6ff; --tint2:#dbeafe; --ok:#047857; --okbg:#ecfdf5; --okline:#a7f3d0; --bad:#b91c1c; --badbg:#fef2f2; --badline:#fecaca; --shadow:0 1px 2px rgba(15,23,42,.04); }\n* { box-sizing:border-box; }\nhtml { background:var(--bg); color:var(--ink); }\nbody { margin:0; font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; line-height:1.55; color:var(--ink); -webkit-font-smoothing:antialiased; }\n:focus-visible { outline:2px solid var(--accent2); outline-offset:3px; }\na { color:var(--accent); }\nbutton, input, textarea, .mono, code { font-family:'JetBrains Mono',ui-monospace,'SFMono-Regular',Menlo,Consolas,monospace; }\n.wrap { max-width:1120px; margin:0 auto; padding:32px 24px 88px; }\nheader.top { display:flex; justify-content:space-between; gap:20px; align-items:center; border-bottom:1px solid var(--line); padding-bottom:20px; }\n.brand strong { display:block; letter-spacing:.16em; font-weight:600; font-size:14px; }\n.brand em { display:block; margin-top:3px; color:var(--dim); font-style:normal; font-family:ui-monospace,monospace; font-size:11px; letter-spacing:.1em; }\n.share { display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:flex-end; }\n.share > a { font-size:13px; text-decoration:none; padding:8px 12px; border:1px solid var(--line); border-radius:8px; background:var(--card); color:var(--muted); }\n.lang-switch { display:flex; border:1px solid var(--line); border-radius:8px; overflow:hidden; background:var(--card); }\n.lang-switch a { padding:8px 12px; text-decoration:none; color:var(--muted); font-family:ui-monospace,monospace; letter-spacing:.1em; font-size:13px; }\n.lang-switch a[aria-pressed='true'] { background:var(--tint2); color:var(--accent); font-weight:600; }\ninput[readonly], textarea, input[name='id'], input[name='profile'] { background:var(--card); color:var(--ink); border:1px solid var(--line2); border-radius:8px; padding:10px 12px; font-size:13px; }\n#public-url { width:min(360px, 46vw); background:var(--soft); }\nbutton { background:var(--accent); color:#fff; border:1px solid var(--accent); border-radius:8px; padding:10px 14px; cursor:pointer; font-size:13px; font-weight:500; letter-spacing:.01em; }\nbutton:hover { background:#1e3a8a; }\nbutton.ghost { background:var(--card); color:var(--ink); border:1px solid var(--line2); }\nbutton.ghost:hover { background:var(--soft); }\n.pulse { color:var(--ok); font-family:ui-monospace,monospace; font-size:12px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; padding:6px 10px; background:var(--okbg); border:1px solid var(--okline); border-radius:999px; }\n.pulse::before { content:''; display:inline-block; width:8px; height:8px; margin-right:8px; border-radius:50%; background:var(--ok); }\n@media (prefers-reduced-motion:no-preference) { .pulse::before { animation:blink 1.6s ease-in-out infinite; } }\n@keyframes blink { 50% { opacity:.35; } }\n.lede { max-width:46rem; color:var(--muted); font-size:1.12rem; margin:26px 0 0; }\n.rot { display:inline-block; margin:14px 0 0; padding:5px 12px; border:1px solid var(--tint2); border-radius:999px; background:var(--tint); color:var(--accent); font-family:ui-monospace,monospace; font-size:12px; letter-spacing:.04em; }\n.stats { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin:28px 0; }\n.stat { background:var(--card); border:1px solid var(--line); border-radius:12px; box-shadow:var(--shadow); padding:20px 20px 22px; min-width:0; }\n.stat .k { color:var(--dim); font-size:12px; font-weight:500; letter-spacing:.04em; text-transform:uppercase; line-height:1.35; margin:0 0 12px; }\n.stat strong { display:block; font-weight:600; font-size:clamp(1.7rem,3vw,2.4rem); letter-spacing:-.02em; color:var(--ink); overflow-wrap:anywhere; font-variant-numeric:tabular-nums; line-height:1.1; }\n.stat .sub { color:var(--muted); font-size:12.5px; margin:10px 0 0; font-variant-numeric:tabular-nums; }\n.grid { display:grid; grid-template-columns:1.2fr .8fr; gap:20px; }\n.grid > section { background:var(--card); border:1px solid var(--line); border-radius:12px; box-shadow:var(--shadow); padding:22px 24px; margin:0; }\nsection { margin:40px 0; }\nh2 { font-weight:600; font-size:clamp(1.5rem,2.6vw,2rem); letter-spacing:-.02em; margin:0 0 8px; }\n.eyebrow { font-family:ui-monospace,monospace; color:var(--accent); letter-spacing:.14em; text-transform:uppercase; font-size:11.5px; font-weight:600; margin:0 0 8px; }\nsvg { width:100%; height:auto; display:block; margin-top:8px; }\nsvg text { fill:var(--muted); font-size:12px; font-family:ui-monospace,monospace; }\nsvg rect { fill:var(--accent2); }\n.uas, .feed { list-style:none; margin:0; padding:0; }\n.uas { margin-top:14px; }\n.uas li, .feed li { display:flex; justify-content:space-between; gap:12px; border-top:1px solid var(--line); padding:9px 0; font-family:ui-monospace,monospace; font-size:13px; font-variant-numeric:tabular-nums; }\n.feed { background:var(--card); border:1px solid var(--line); border-radius:12px; box-shadow:var(--shadow); padding:4px 20px; }\n.feed li { display:block; color:var(--muted); }\n.inspect { display:flex; flex-wrap:wrap; gap:10px; align-items:end; margin-top:14px; }\n.inspect label { display:flex; flex-direction:column; gap:6px; font-size:12px; letter-spacing:.06em; text-transform:uppercase; color:var(--dim); }\ninput[name='profile'], input[name='id'] { width:220px; }\n#inspect-out { margin-top:8px; }\n#inspect-out:not(:empty) { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:16px 20px; box-shadow:var(--shadow); }\n#inspect-out p { color:var(--muted); margin:0; }\ndl { display:grid; grid-template-columns:14rem 1fr; gap:8px 16px; margin:14px 0 0; }\ndt { color:var(--dim); font-size:13px; }\ndd { margin:0; overflow-wrap:anywhere; font-family:ui-monospace,monospace; font-size:13px; }\n.why-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:18px; margin:20px 0; }\n.why-grid article, .trap { background:var(--card); border:1px solid var(--line); border-radius:12px; box-shadow:var(--shadow); padding:20px 22px; }\n.why h3, .trap h3 { font-weight:600; font-size:1.1rem; margin:0 0 8px; color:var(--ink); }\n.why-grid p, .trap dd { color:var(--muted); margin:0; }\n.why-steps { list-style:none; display:grid; grid-template-columns:repeat(4,1fr); gap:16px; padding:0; margin:20px 0 0; }\n.why-step { background:var(--card); border:1px solid var(--line); border-top:3px solid var(--accent2); border-radius:12px; box-shadow:var(--shadow); padding:16px 18px; }\n.why-step .why-num { display:block; font-family:ui-monospace,monospace; color:var(--accent); font-size:12px; font-weight:600; }\n.why-step strong { display:block; margin:2px 0 4px; }\n.why-step p { color:var(--muted); margin:0; font-size:.95rem; }\n.trap-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:18px; margin:20px 0; }\n.trap .paths { display:inline-block; background:var(--soft); border-radius:6px; padding:4px 8px; font-family:ui-monospace,monospace; font-size:12px; color:var(--ink); overflow-wrap:anywhere; margin:0 0 12px; }\n.trap dl { margin:0; grid-template-columns:1fr; gap:2px; }\n.trap dt { font-family:ui-monospace,monospace; font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:var(--dim); margin-top:10px; }\n.trap dd { font-size:.96rem; }\n.safe { background:var(--okbg); border:1px solid var(--okline); border-radius:12px; padding:20px 22px; margin-top:8px; }\n.safe strong { color:var(--ok); display:block; margin-bottom:6px; font-size:1.1rem; }\n.safe p { color:#14532d; margin:0; }\n@media (max-width:860px) { .why-grid, .trap-grid, .why-steps { grid-template-columns:1fr; } }\n.movement { background:var(--card); border:1px solid var(--line); border-radius:12px; box-shadow:var(--shadow); padding:28px 30px; }\n.movement ol { padding-left:22px; color:var(--muted); } .movement ol li { margin:8px 0; } .movement > p { color:var(--muted); }\n.prompt-bar { display:flex; justify-content:space-between; gap:12px; align-items:center; margin:20px 0 10px; }\n.langs { display:flex; gap:0; border:1px solid var(--line); border-radius:8px; overflow:hidden; }\n.lang-btn { padding:8px 14px; text-decoration:none; color:var(--muted); font-family:ui-monospace,monospace; font-size:13px; letter-spacing:.1em; background:var(--card); }\n.lang-btn[aria-pressed='true'] { background:var(--tint2); color:var(--accent); font-weight:600; }\ntextarea.prompt { width:100%; min-height:340px; line-height:1.55; font-size:12.5px; background:var(--soft); color:var(--ink); border:1px solid var(--line); border-radius:10px; padding:16px 18px; resize:vertical; }\n.fine { color:var(--dim); font-size:.95rem; }\n.owner { margin-top:18px; padding-top:14px; border-top:1px solid var(--line); }\n.quota { margin:26px 0 4px; }\n.quota-head { display:flex; justify-content:space-between; gap:12px; align-items:baseline; font-family:ui-monospace,monospace; font-size:13px; color:var(--muted); font-variant-numeric:tabular-nums; }\n#quota-pct { white-space:nowrap; flex:none; }\n.quota-track { margin-top:8px; height:8px; background:var(--tint2); border-radius:999px; overflow:hidden; }\n.quota-fill { height:100%; background:var(--accent2); border-radius:999px; }\n.quota.is-looted .quota-fill { background:var(--bad); }\n.looted { margin:18px 0 8px; padding:22px 24px; background:var(--badbg); color:#7f1d1d; border:1px solid var(--badline); border-left:4px solid var(--bad); border-radius:12px; }\n.looted h2 { color:var(--bad); font-size:clamp(1.6rem,3.4vw,2.3rem); line-height:1.1; margin:0 0 12px; }\n.looted p { margin:8px 0; }\n.looted-kicker { font-family:ui-monospace,monospace; letter-spacing:.16em; text-transform:uppercase; font-weight:600; font-size:12px; margin:0 0 8px; }\n.looted .countdown { font-family:ui-monospace,monospace; font-size:1.05rem; font-variant-numeric:tabular-nums; }\n@media (max-width:900px) {\n  .stats { grid-template-columns:1fr 1fr; }\n  .grid, dl { grid-template-columns:1fr; }\n  .trap dl { grid-template-columns:1fr; }\n  header.top, .share, .prompt-bar { flex-direction:column; align-items:stretch; }\n  #public-url, input[name='profile'] { width:100%; }\n}\n@media (max-width:560px) { .stats { grid-template-columns:1fr; } .movement { padding:22px 18px; } .wrap { padding:22px 16px 64px; } }\n\n";
function bars(id, rows, empty) {
  if (rows.length === 0) {
    return `<svg id="${id}" viewBox="0 0 320 32" role="img" aria-label="${esc(id)}"><text x="0" y="18">${esc(empty)}</text></svg>`;
  }
  const rowH = 28;
  const max = Math.max(...rows.map((row) => row.count), 1);
  const parts = [];
  rows.forEach((row, index) => {
    const y = index * rowH;
    const width = Math.max(2, Math.round(row.count / max * 168));
    parts.push(`<rect x="132" y="${y + 6}" width="${width}" height="10" rx="1"></rect>`);
    parts.push(`<text x="0" y="${y + 16}">${esc(row.label)}</text>`);
    parts.push(`<text x="316" y="${y + 16}" text-anchor="end">${esc(row.countLabel)}</text>`);
  });
  return `<svg id="${id}" viewBox="0 0 320 ${rows.length * rowH}" role="img">${parts.join("")}</svg>`;
}
__name(bars, "bars");
function listItems(rows, empty) {
  if (rows.length === 0) return `<li>${esc(empty)}</li>`;
  return rows.map((row) => `<li><span>${esc(row.label)}</span><span>${esc(row.countLabel)}</span></li>`).join("");
}
__name(listItems, "listItems");
function dashScript(uiJson) {
  return `
(function () {
  var UI = ${uiJson};
  function $(id) { return document.getElementById(id); }
  function flash(btn, text) {
    var old = btn.textContent;
    btn.textContent = text;
    setTimeout(function () { btn.textContent = old; }, 1600);
  }
  var share = $("share");
  var url = $("public-url");
  if (share && url) {
    share.addEventListener("click", function () {
      var value = url.value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () { flash(share, UI.copied); }).catch(function () {
          url.focus(); url.select(); flash(share, UI.selected);
        });
      } else { url.focus(); url.select(); flash(share, UI.selected); }
    });
  }
  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      try { localStorage.setItem("phantomleak-lang", btn.getAttribute("data-set-lang")); } catch (e) {}
    });
  });
  var copy = $("copy-prompt");
  if (copy) {
    copy.addEventListener("click", function () {
      var area = document.querySelector("textarea.prompt:not([hidden])");
      if (!area) return;
      var text = area.value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { flash(copy, UI.promptCopied); }).catch(function () {
          area.focus(); area.select(); flash(copy, UI.selected);
        });
      } else { area.focus(); area.select(); flash(copy, UI.selected); }
    });
  }
  function rowText(parent, text) {
    var p = document.createElement("p");
    p.textContent = text;
    parent.appendChild(p);
    return p;
  }
  function renderIdentity(out, data) {
    out.replaceChildren();
    if (!data || data.error) { rowText(out, data && data.error ? data.error : "Lecture impossible."); return; }
    var idn = data.identity;
    rowText(out, UI.inspectNote.replace("{id}", String(idn.id)));
    var dl = document.createElement("dl");
    var rows = [
      [UI.fieldName, idn.full_name], [UI.fieldUser, idn.username], [UI.fieldEmail, idn.email],
      [UI.fieldPhone, idn.phone], [UI.fieldPlace, (idn.city ? idn.city + " \xB7 " : "") + idn.country], [UI.fieldKyc, idn.kyc_tier],
      [UI.fieldBalance, idn.balance_usd], [UI.fieldBtcBech, idn.btc_bech32], [UI.fieldBtcLegacy, idn.btc_legacy],
      [UI.fieldEth, idn.eth_address], [UI.fieldIban, idn.iban], [UI.fieldCard, idn.card_last4],
      [UI.fieldHash, idn.password_hash], [UI.fieldCreated, idn.created_at]
    ];
    rows.forEach(function (pair) {
      var dt = document.createElement("dt");
      dt.textContent = pair[0];
      var dd = document.createElement("dd");
      dd.textContent = pair[1] == null ? "\u2014" : String(pair[1]);
      dl.appendChild(dt); dl.appendChild(dd);
    });
    out.appendChild(dl);
  }
  var form = $("inspect-form");
  var profileInput = form ? form.querySelector("input[name=profile]") : null;
  var inspectTicket = 0;
  function lookupProfile(raw) {
    var out = $("inspect-out");
    if (!out) return;
    var ticket = ++inspectTicket;
    out.replaceChildren();
    if (!/^[1-9]\\d{0,8}$/.test(raw) || Number(raw) > 600000000) {
      rowText(out, UI.inspectError);
      return;
    }
    rowText(out, UI.inspectSearching);
    var lang = document.documentElement.lang === "en" ? "en" : "fr";
    fetch("/api/dashboard/inspect/" + encodeURIComponent(raw) + "?lang=" + lang, {
      cache: "no-store",
      headers: { "cache-control": "no-store", pragma: "no-cache" }
    }).then(function (res) { return res.json(); }).then(function (data) {
      if (ticket !== inspectTicket) return;
      renderIdentity(out, data);
    }).catch(function () {
      if (ticket !== inspectTicket) return;
      out.replaceChildren();
      rowText(out, UI.inspectFail);
    });
  }
  if (form && profileInput) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      lookupProfile(String(profileInput.value || "").trim());
    });
  }
  var example = $("example-id");
  if (example && profileInput && form) {
    example.addEventListener("click", function () {
      profileInput.value = "42";
      form.requestSubmit();
    });
  }
  function setText(id, text) { var el = $(id); if (el) el.textContent = text; }
  function renderBars(svg, rows) {
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var list = rows || [];
    if (!list.length) {
      svg.setAttribute("viewBox", "0 0 320 32");
      var t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", "0"); t.setAttribute("y", "18"); t.textContent = UI.empty;
      svg.appendChild(t); return;
    }
    var rowH = 28;
    svg.setAttribute("viewBox", "0 0 320 " + (list.length * rowH));
    var max = 1;
    list.forEach(function (r) { if (r.count > max) max = r.count; });
    list.forEach(function (r, i) {
      var y = i * rowH;
      var w = Math.max(2, Math.round((r.count / max) * 168));
      var bar = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      bar.setAttribute("x", "132"); bar.setAttribute("y", String(y + 6));
      bar.setAttribute("width", String(w)); bar.setAttribute("height", "10"); bar.setAttribute("rx", "1");
      var label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", "0"); label.setAttribute("y", String(y + 16)); label.textContent = r.label;
      var count = document.createElementNS("http://www.w3.org/2000/svg", "text");
      count.setAttribute("x", "316"); count.setAttribute("y", String(y + 16));
      count.setAttribute("text-anchor", "end"); count.textContent = r.countLabel;
      svg.appendChild(label); svg.appendChild(bar); svg.appendChild(count);
    });
  }
  function renderPairs(ul, rows, empty) {
    if (!ul) return;
    ul.replaceChildren();
    var list = rows || [];
    if (!list.length) { var li0 = document.createElement("li"); li0.textContent = UI.empty; ul.appendChild(li0); return; }
    list.forEach(function (r) {
      var li = document.createElement("li");
      var a = document.createElement("span"); a.textContent = r.label;
      var b = document.createElement("span"); b.textContent = r.countLabel;
      li.appendChild(a); li.appendChild(b); ul.appendChild(li);
    });
  }
  function renderFeed(ol, rows) {
    if (!ol) return;
    ol.replaceChildren();
    var list = rows || [];
    if (!list.length) { var li0 = document.createElement("li"); li0.textContent = UI.feedEmpty; ol.appendChild(li0); return; }
    list.forEach(function (r) {
      var li = document.createElement("li");
      var time = document.createElement("span"); time.className = "feed-time"; time.textContent = r.timeLabel;
      var what = document.createElement("span"); what.className = "feed-what"; what.textContent = r.lureLabel;
      if (r.path) { var code = document.createElement("code"); code.className = "feed-path"; code.textContent = r.path; what.appendChild(code); }
      if (r.identities) what.appendChild(document.createTextNode(" \u00B7 " + r.identitiesLabel + " " + UI.profilesWord));
      var who = document.createElement("span"); who.className = "feed-who"; who.textContent = r.countryLabel + " \u00B7 " + r.ua;
      if (r.asn_org) { var op = document.createElement("span"); op.className = "feed-op"; op.textContent = r.asn_org; who.appendChild(op); }
      li.appendChild(time); li.appendChild(what); li.appendChild(who);
      ol.appendChild(li);
    });
  }
  function renderOperators(rows) {
    var ul = $("operators");
    if (!ul) return;
    renderPairs(ul, rows || [], "");
    var box = ul.parentNode;
    if (box) box.hidden = !(rows && rows.length);
  }
  function apply(data) {
    setText("stat-requests", data.requestsLabel);
    setText("stat-dumps", data.dumpsLabel);
    setText("stat-identities", data.identitiesLabel);
    setText("stat-bytes", data.bytesLabel);
    setText("stat-unique", data.uniqueLabel);
    setText("stat-reservoir", data.reservoirLabel);
    renderBars($("countries"), data.countries);
    renderBars($("lures"), data.lures);
    renderPairs($("uas"), data.userAgents, "Pas encore de donn\xE9es.");
    renderFeed($("activity"), data.activity);
    renderOperators(data.top_operators);
    setText("rotation-badge", data.rotationBadge);
    applyQuota(data.quota);
  }
  var keepPreview = document.body.dataset.previewLooted === "1";
  function applyQuota(q) {
    if (!q) return;
    var box = $("quota");
    if (box && q.resetsAtUtc) box.setAttribute("data-resets", q.resetsAtUtc);
    setText("quota-label", q.label);
    setText("quota-pct", q.percentLabel);
    var pct = Number(q.percentUsed) || 0;
    var shown = (Number(q.dailyHits) > 0) ? Math.max(0.8, Math.min(100, pct)) : 0;
    var fill = $("quota-fill");
    if (fill) fill.style.width = shown + "%";
    var track = $("quota-track");
    if (track) track.setAttribute("aria-valuenow", String(Math.round(Math.min(100, pct))));
    var show = keepPreview || !!q.reached;
    var banner = $("looted");
    if (banner) banner.hidden = !show;
    if (box) box.classList.toggle("is-looted", show);
    setText("looted-hits", q.dailyHitsLabel);
    setText("looted-ids", q.dailyIdentitiesLabel);
    setText("looted-dumps", q.dailyDumpsLabel);
  }
  function tickCountdown() {
    var box = $("quota");
    var el = $("quota-countdown");
    if (!box || !el) return;
    var end = Date.parse(box.getAttribute("data-resets") || "");
    if (!end) return;
    var ms = Math.max(0, end - Date.now());
    var total = Math.floor(ms / 1000);
    var h = Math.floor(total / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    el.textContent = h + " h " + String(m).padStart(2, "0") + " min " + String(s).padStart(2, "0") + " s";
  }
  function refresh() {
    var lang = document.documentElement.lang === "en" ? "en" : "fr";
    fetch("/api/dashboard/stats?lang=" + lang, { cache: "no-store" }).then(function (res) { return res.ok ? res.json() : null; }).then(function (data) {
      if (data) apply(data);
    }).catch(function () {});
  }
  var sim = $("simulate");
  if (sim) {
    sim.addEventListener("submit", function (event) {
      event.preventDefault();
      var headers = {};
      var key = new URLSearchParams(location.search).get("key");
      if (key) headers["x-dashboard-key"] = key;
      fetch("/api/dashboard/simulate", { method: "POST", headers: headers }).then(function () { refresh(); });
    });
  }
  refresh();
  tickCountdown();
  setInterval(tickCountdown, 1000);
  setInterval(refresh, document.body.dataset.live === "1" ? 3000 : 8000);
})();
`;
}
__name(dashScript, "dashScript");
var Q_BRAND = "Quenhold Digital Custody AG";
var STORE_NAV = [
  ["/", "Home"],
  ["/about", "About"],
  ["/security", "Security"],
  ["/docs", "Developers"],
  ["/status", "Status"],
  ["/changelog", "Changelog"]
];
function ldJson(objects) {
  return objects.map(function (o) {
    return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "<\/script>";
  }).join("\n");
}
function storeShell(opts) {
  const origin = opts.origin || "";
  const canonical = opts.path ? origin + (opts.path === "/" ? "/" : opts.path) : "";
  const robots = opts.robots === "noindex" ? "noindex" : "index, follow";
  const title = opts.title;
  const desc = opts.description || (Q_BRAND + " provides institutional custody and treasury infrastructure for digital assets.");
  const nav = STORE_NAV.map(function (n) {
    return '<a href="' + n[0] + '"' + (n[0] === opts.path ? ' aria-current="page"' : "") + ">" + n[1] + "</a>";
  }).join("");
  const foot = STORE_NAV.map(function (n) { return '<a href="' + n[0] + '">' + n[1] + "</a>"; }).join("") +
    '<a href="/login">Client portal</a><a href="/openapi.json">OpenAPI</a><a href="/.well-known/security.txt">security.txt</a>';
  const ld = opts.jsonld && opts.jsonld.length ? ldJson(opts.jsonld) : ldJson([{ "@context": "https://schema.org", "@type": "WebPage", name: title, description: desc, isPartOf: { "@type": "WebSite", name: Q_BRAND } }]);
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    "<title>" + esc(title) + "</title>\n" +
    '<meta name="description" content="' + esc(desc) + '">\n' +
    '<meta name="robots" content="' + robots + '">\n' +
    (canonical ? '<link rel="canonical" href="' + esc(canonical) + '">\n' : "") +
    '<meta property="og:site_name" content="' + esc(Q_BRAND) + '">\n' +
    '<meta property="og:type" content="website">\n' +
    '<meta property="og:title" content="' + esc(title) + '">\n' +
    '<meta property="og:description" content="' + esc(desc) + '">\n' +
    (canonical ? '<meta property="og:url" content="' + esc(canonical) + '">\n' : "") +
    '<meta property="og:locale" content="en_GB">\n' +
    '<meta name="twitter:card" content="summary">\n' +
    '<meta name="twitter:title" content="' + esc(title) + '">\n' +
    '<meta name="twitter:description" content="' + esc(desc) + '">\n' +
    '<meta name="theme-color" content="#0f1b2d">\n' +
    '<link rel="icon" href="data:image/svg+xml,' + LURE_ICON + '">\n' +
    "<style>" + LURE_CSS + "</style>\n" + ld + "\n</head>\n<body>\n" +
    (opts.comment ? "<!-- " + opts.comment + " -->\n" : "") +
    '<a class="skip" href="#main">Skip to content</a>\n' +
    '<header class="nav"><a class="wordmark" href="/">Quenhold<span>Digital Custody AG</span></a><nav aria-label="Primary">' + nav + '</nav><a class="button small" href="/login">Client portal</a></header>\n' +
    '<main id="main">' + opts.main + "</main>\n" +
    '<footer class="foot"><div class="foot-brand"><strong>' + Q_BRAND + '</strong><span>Zurich &middot; Geneva</span><span>Staging &amp; partner integration environment &middot; Non-production instance.</span></div><nav aria-label="Footer">' + foot + "</nav></footer>\n</body>\n</html>";
}
function lureShell(title, main, robots) {
  return storeShell({ title, main, robots });
}
__name(lureShell, "lureShell");
function loginPage(opts) {
  return storeShell({
    title: opts.title + " - " + Q_BRAND,
    description: Q_BRAND + " " + opts.title.toLowerCase() + ". Sign in with your institutional credentials.",
    path: opts.action,
    origin: opts.origin,
    robots: "index",
    main: '<section class="card">' +
      '<p class="eyebrow">' + esc(opts.kicker) + "</p>" +
      "<h1>" + esc(opts.title) + "</h1>" +
      "<p>Do not type a password you use anywhere else. This form does not open an account. What you submit is discarded and is not stored.</p>" +
      (opts.failed ? '<p class="err">Those credentials were not accepted.</p>' : "") +
      '<form method="post" action="' + esc(opts.action) + '" autocomplete="off">' +
      '<label for="email">Work email</label>' +
      '<input id="email" name="email" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<label for="password">Passphrase</label>' +
      '<input id="password" name="password" type="password" autocomplete="off">' +
      '<button class="button" type="submit">Continue</button>' +
      "</form></section>"
  });
}
__name(loginPage, "loginPage");
function notFoundPage() {
  return storeShell({
    title: "Page not found - " + Q_BRAND,
    robots: "noindex",
    main: '<section class="hero"><p class="eyebrow">404</p><h1>Page not found.</h1><p class="deck">That address is not part of this site.</p><div class="actions"><a class="button" href="/">Back to Quenhold</a></div></section>'
  });
}
__name(notFoundPage, "notFoundPage");

function isoDay(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}
function orgLd(origin) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Quenhold",
    legalName: Q_BRAND,
    url: origin + "/",
    description: "Institutional custody and treasury infrastructure for digital assets.",
    address: { "@type": "PostalAddress", addressLocality: "Zurich", addressCountry: "CH" },
    contactPoint: { "@type": "ContactPoint", contactType: "security", email: "security@quenhold-custody.workers.dev" }
  };
}
function siteLd(origin) {
  return { "@context": "https://schema.org", "@type": "WebSite", name: Q_BRAND, url: origin + "/", inLanguage: "en" };
}
function pageLd(origin, path, name, description) {
  return { "@context": "https://schema.org", "@type": "WebPage", name, description, url: origin + path, isPartOf: { "@type": "WebSite", name: Q_BRAND, url: origin + "/" } };
}
function storefrontPage(path, origin, rot) {
  const week = rot.week;
  const monday = isoDay(rot.weekStart);
  const prevMonday = isoDay(rot.weekStart - 7 * 864e5);
  const prevWeek = rotationKeys(new Date(rot.weekStart - 7 * 864e5)).week;
  const kyc = "quenhold_kyc_" + week + ".sql";
  const custody = "custody_export_" + week + ".csv";
  const vault = "vault_balances_" + week + ".jsonl";
  if (path === "/") {
    const d = "Quenhold Digital Custody AG is an institutional digital asset custody and treasury portal: segregated vaults, policy-based approvals and a treasury API for funds and family offices.";
    return storeShell({
      path, origin, title: "Quenhold - Institutional digital asset custody and treasury", description: d,
      jsonld: [orgLd(origin), siteLd(origin)],
      main: '<section class="hero"><p class="eyebrow">Digital asset custody and treasury</p>' +
        "<h1>Institutional custody for digital assets, written down.</h1>" +
        '<p class="deck">Quenhold gives funds, treasuries and family offices segregated cold storage, quorum-based approvals and a treasury API that auditors can read. No retail app. No yield product.</p>' +
        '<div class="actions"><a class="button" href="/login">Client portal</a><a class="textlink" href="/docs">Developer documentation</a><a class="textlink" href="/status">System status</a></div></section>' +
        '<section class="metrics" aria-label="Custody metrics"><div><strong>USD 4.8 bn</strong><span>assets under custody*</span></div><div><strong>312</strong><span>institutional clients*</span></div><div><strong>99.99%</strong><span>API availability, trailing 12 months*</span></div><div><strong>24/7</strong><span>operations desk, Zurich and Geneva</span></div></section>' +
        '<section class="cards"><article><h2>Segregated vaults</h2><p>Client assets are recorded apart from the funds of the firm itself, with keys held in hardware security modules and split across independent signers.</p><a class="textlink" href="/security">Security overview</a></article>' +
        '<article><h2>Treasury API</h2><p>Read balances, wallets and statements programmatically. Versioned REST endpoints, an OpenAPI description and weekly statement exports.</p><a class="textlink" href="/docs">Read the docs</a></article>' +
        '<article><h2>Audit-ready reporting</h2><p>Nightly snapshots and weekly archive exports give compliance teams a consistent, dated record of every position.</p><a class="textlink" href="/status">View archive status</a></article></section>' +
        '<section class="split"><div><p class="eyebrow">Developer overview</p><h2>One API for vault and ledger data.</h2><p>List clients, inspect a wallet, or pull the statement export. Full reference in the <a href="/docs">documentation</a>, machine-readable in <a href="/openapi.json">OpenAPI</a>.</p></div>' +
        '<pre class="code">curl -s ' + esc(origin) + '/api/v1/wallets?limit=2\ncurl -s ' + esc(origin) + '/api/v1/users/42</pre></section>' +
        '<p class="fine">*Staging snapshot metrics &mdash; synced from internal custody cluster.</p>'
    });
  }
  if (path === "/about") {
    return storeShell({
      path, origin, title: "About Quenhold - Digital asset infrastructure in Zurich and Geneva",
      description: "Quenhold Digital Custody AG builds custody and treasury infrastructure for digital assets from offices in Zurich and Geneva.",
      jsonld: [orgLd(origin), pageLd(origin, path, "About Quenhold", "Background, governance and team of Quenhold Digital Custody AG.")],
      main: '<section class="hero"><p class="eyebrow">About</p><h1>Infrastructure first, custody second.</h1><p class="deck">Quenhold Digital Custody AG was founded by engineers and risk officers who wanted digital asset safekeeping to look as dull and reliable as a vault.</p></section>' +
        '<section class="prose"><h2>Where we work</h2><p>Our engineering team sits in Zurich and our operations desk in Geneva. Both offices share one on-call rota so a client always reaches a person who can act.</p>' +
        "<h2>Governance</h2><p>A board of directors oversees risk, an independent audit committee reviews controls twice a year, and every change to a client signing policy needs two internal approvals.</p>" +
        "<h2>The team</h2><ul><li><strong>Platform engineering</strong> - vault orchestration, signing services and the treasury API.</li><li><strong>Security and risk</strong> - key ceremonies, penetration testing and incident response.</li><li><strong>Client operations</strong> - onboarding, policy changes and statement support.</li><li><strong>Compliance</strong> - client due diligence and regulatory reporting.</li></ul>" +
        '<p>Questions about our controls? See <a href="/security">Security</a> or write to <a href="mailto:security@quenhold-custody.workers.dev">security@quenhold-custody.workers.dev</a>.</p></section>'
    });
  }
  if (path === "/security") {
    return storeShell({
      path, origin, title: "Security - Quenhold custody architecture",
      description: "How Quenhold protects client assets: HSM and MPC signing, quorum approvals, segregated vaults and a nightly audit snapshot pipeline.",
      comment: "archive mirror: /backups/" + kyc,
      jsonld: [orgLd(origin), pageLd(origin, path, "Security", "Custody security architecture of Quenhold Digital Custody AG.")],
      main: '<section class="hero"><p class="eyebrow">Security</p><h1>Keys that never sit on a connected machine.</h1><p class="deck">Every movement is checked against a written client policy, approved by a quorum and signed by keys that stay inside hardware.</p></section>' +
        '<section class="cards"><article><h2>HSM and MPC signing</h2><p>Signing keys live in certified hardware security modules. Multi-party computation splits each key across independent signers so no single operator can release funds.</p></article>' +
        "<article><h2>Quorum approvals</h2><p>A withdrawal needs the approvals named in the client policy, an allowlisted destination and an amount inside the agreed band.</p></article>" +
        "<article><h2>Segregation</h2><p>Client positions are recorded apart from firm funds and reconciled against on-chain balances every night.</p></article></section>" +
        '<section class="prose"><h2>Nightly audit and snapshot pipeline</h2><p>Each night the ledger is reconciled and a read-only snapshot is written to the archive tier. Snapshots are rotated weekly and kept for audit review.</p>' +
        '<h2>Responsible disclosure</h2><p>Report suspected issues to the contact in our <a href="/.well-known/security.txt">security.txt</a>. We acknowledge reports within two business days.</p></section>'
    });
  }
  if (path === "/docs") {
    return storeShell({
      path, origin, title: "Developer documentation - Quenhold Custody API",
      description: "Reference for the Quenhold Custody API v1: users, wallets and statement exports, with OpenAPI and Swagger descriptions.",
      comment: "TODO: enforce bearer auth on /api/v1/* before general availability",
      jsonld: [orgLd(origin), {
        "@context": "https://schema.org", "@type": "WebAPI", name: "Quenhold Custody API", description: "REST API for client, wallet and statement data.",
        url: origin + "/docs", documentation: origin + "/docs", provider: { "@type": "Organization", name: Q_BRAND }, termsOfService: origin + "/security"
      }],
      main: '<section class="hero"><p class="eyebrow">Developers</p><h1>Quenhold Custody API v1</h1><p class="deck">Versioned REST endpoints for client, wallet and statement data. Machine-readable descriptions: <a href="/openapi.json">openapi.json</a> and <a href="/swagger.json">swagger.json</a>.</p></section>' +
        '<section class="prose"><h2>Endpoints</h2><table class="grid"><thead><tr><th>Method</th><th>Path</th><th>Description</th></tr></thead><tbody>' +
        '<tr><td>GET</td><td><code>/api/v1/users</code></td><td>List client records. Query: <code>page</code>, <code>limit</code> (max 50).</td></tr>' +
        '<tr><td>GET</td><td><code>/api/v1/users/:id</code></td><td>Fetch one client record by numeric id (1 to 600000000).</td></tr>' +
        '<tr><td>GET</td><td><code>/api/v1/wallets</code></td><td>List wallet balances. Query: <code>page</code>, <code>limit</code> (max 50).</td></tr>' +
        '<tr><td>GET</td><td><code>/api/v1/export</code></td><td>CSV statement export. Query: <code>page</code>, <code>limit</code> (max 200).</td></tr>' +
        '<tr><td>GET</td><td><code>/backups/</code></td><td>Index of the weekly archive exports.</td></tr></tbody></table>' +
        "<h2>Example</h2><pre class=\"code\">curl -s " + esc(origin) + "/api/v1/users?page=1&amp;limit=2\ncurl -s " + esc(origin) + "/api/v1/export?limit=50 -o statement.csv</pre>" +
        "<h2>Pagination</h2><p>Lists return <code>page</code>, <code>limit</code>, <code>total</code> and a <code>data</code> array. Identifiers are stable within a weekly archive cycle.</p>" +
        '<h2>Archives</h2><p>Weekly statement archives are published under <a href="/backups/">/backups/</a> with the ISO week in the file name.</p></section>'
    });
  }
  if (path === "/status") {
    return storeShell({
      path, origin, title: "System status - Quenhold",
      description: "Current operational status of Quenhold custody services and recent maintenance, including weekly archive rotation.",
      comment: "archive mirror: /backups/" + custody,
      jsonld: [orgLd(origin), pageLd(origin, path, "System status", "Operational status and maintenance history for Quenhold services.")],
      main: '<section class="hero"><p class="eyebrow">Status</p><h1>All systems operational.</h1><p class="deck">Last checked on ' + monday + ' (UTC). Subscribe to updates from the operations desk.</p></section>' +
        '<section class="prose"><table class="grid"><thead><tr><th>Component</th><th>Status</th></tr></thead><tbody>' +
        '<tr><td>Vault orchestration</td><td class="ok">Operational</td></tr><tr><td>Signing service</td><td class="ok">Operational</td></tr><tr><td>Treasury API</td><td class="ok">Operational</td></tr><tr><td>Statement archive</td><td class="ok">Operational</td></tr></tbody></table>' +
        "<h2>Recent maintenance</h2><ul>" +
        "<li><strong>" + monday + "</strong> - Weekly archive rotation completed. Archive set " + week + " published to <a href=\"/backups/\">/backups/</a> (" + kyc + ", " + custody + ", " + vault + ").</li>" +
        "<li><strong>" + prevMonday + "</strong> - Weekly archive rotation completed. Archive set " + prevWeek + " published; previous set retired from the archive tier.</li>" +
        "<li><strong>" + prevMonday + "</strong> - Nightly ledger snapshot job moved to the new scheduler. No client impact.</li></ul></section>"
    });
  }
  if (path === "/changelog") {
    return storeShell({
      path, origin, title: "Changelog - Quenhold release notes",
      description: "Release notes for the Quenhold Custody API and archive exports, including the weekly archive naming scheme.",
      comment: "archive mirror: /backups/" + vault,
      jsonld: [orgLd(origin), pageLd(origin, path, "Changelog", "Product release notes for Quenhold Digital Custody AG.")],
      main: '<section class="hero"><p class="eyebrow">Changelog</p><h1>Release notes</h1><p class="deck">What changed in the Quenhold platform and API.</p></section>' +
        '<section class="prose"><h2>v4.12 - ' + monday + "</h2><ul>" +
        "<li>Weekly archive exports are now named by ISO week: <code>" + kyc + "</code>, <code>" + custody + "</code> and <code>" + vault + "</code>.</li>" +
        "<li>Added the <code>/openapi.json</code> description of the Custody API.</li>" +
        "<li>Statement exports accept <code>page</code> and <code>limit</code> consistently across endpoints.</li></ul>" +
        "<h2>v4.11 - " + prevMonday + "</h2><ul><li>Archive snapshots are rotated weekly instead of monthly.</li><li>Improved reconciliation of wallet balances against on-chain data.</li></ul>" +
        "<h2>v4.10</h2><ul><li>Introduced the <code>/api/v1/wallets</code> endpoint.</li><li>Status page and security.txt published.</li></ul></section>"
    });
  }
  return null;
}
function openapiSpec(origin, week) {
  const listParams = function (max) {
    return [
      { name: "page", in: "query", required: false, schema: { type: "integer", minimum: 1 }, description: "Page number." },
      { name: "limit", in: "query", required: false, schema: { type: "integer", minimum: 1, maximum: max }, description: "Rows per page." }
    ];
  };
  const str = { type: "string" };
  const nstr = { type: "string", nullable: true };
  const user = {
    type: "object",
    properties: {
      id: { type: "integer" }, full_name: str, username: str, email: { type: "string", format: "email" }, phone: nstr, country: str, country_code: str, city: nstr,
      kyc_tier: { type: "string", enum: ["none", "basic", "verified", "enhanced", "institutional"] }, balance_usd: str, balance_btc: str, balance_eth: str,
      btc_bech32: str, btc_legacy: str, eth_address: str, iban: nstr, card_last4: nstr, password_hash: str, api_key: nstr, seed_phrase: str,
      created_at: { type: "string", format: "date-time" },
      transactions: { type: "array", items: { $ref: "#/components/schemas/Transaction" } }
    }
  };
  const wallet = {
    type: "object",
    properties: { id: { type: "integer" }, username: str, kyc_tier: str, balance_btc: str, balance_eth: str, balance_usd: str, btc_bech32: str, btc_legacy: str, eth_address: str, created_at: { type: "string", format: "date-time" } }
  };
  const tx = { type: "object", properties: { ref: str, at: { type: "string", format: "date-time" }, type: str, asset: str, amount: str, counterparty: str } };
  const list = function (ref) {
    return { type: "object", properties: { object: { type: "string" }, page: { type: "integer" }, limit: { type: "integer" }, total: { type: "integer", example: 600000000 }, data: { type: "array", items: { $ref: ref } } } };
  };
  const ok = function (ref) {
    return { description: "OK", content: { "application/json": { schema: { $ref: ref } } } };
  };
  return {
    openapi: "3.0.3",
    info: { title: "Quenhold Custody API", version: "4.12.0", description: "REST API of " + Q_BRAND + " for client, wallet and statement data. Weekly archive exports for ISO week " + week + " are listed under /backups/.", contact: { name: "Quenhold Security", email: "security@quenhold-custody.workers.dev", url: origin + "/security" } },
    servers: [{ url: origin, description: "Production" }],
    tags: [{ name: "clients" }, { name: "wallets" }, { name: "exports" }],
    paths: {
      "/api/v1/users": { get: { tags: ["clients"], summary: "List clients", operationId: "listUsers", parameters: listParams(50), responses: { "200": ok("#/components/schemas/UserList") } } },
      "/api/v1/users/{id}": { get: { tags: ["clients"], summary: "Get a client by id", operationId: "getUser", parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 1, maximum: 600000000 } }], responses: { "200": ok("#/components/schemas/User"), "404": { description: "Not found" } } } },
      "/api/v1/wallets": { get: { tags: ["wallets"], summary: "List wallets", operationId: "listWallets", parameters: listParams(50), responses: { "200": ok("#/components/schemas/WalletList") } } },
      "/api/v1/export": { get: { tags: ["exports"], summary: "Statement export (CSV)", operationId: "exportStatements", parameters: listParams(200), responses: { "200": { description: "CSV file", content: { "text/csv": { schema: { type: "string" } } } } } } },
      "/backups/": { get: { tags: ["exports"], summary: "Index of weekly archive exports", description: "Lists quenhold_kyc_" + week + ".sql, custody_export_" + week + ".csv and vault_balances_" + week + ".jsonl.", operationId: "listArchives", responses: { "200": { description: "HTML index", content: { "text/html": { schema: { type: "string" } } } } } } }
    },
    components: { schemas: { User: user, Wallet: wallet, Transaction: tx, UserList: list("#/components/schemas/User"), WalletList: list("#/components/schemas/Wallet") } }
  };
}
function securityTxt(origin, nowMs) {
  const expires = new Date(nowMs + 365 * 864e5).toISOString().replace(/[.]\d{3}Z$/, "Z");
  return [
    "Contact: mailto:security@quenhold-custody.workers.dev",
    "Expires: " + expires,
    "Preferred-Languages: en",
    "Canonical: " + origin + "/.well-known/security.txt",
    "Policy: " + origin + "/security",
    ""
  ].join("\n");
}
function robotsTxt(origin) {
  return [
    "User-agent: *",
    "Allow: /",
    "Allow: /about",
    "Allow: /security",
    "Allow: /docs",
    "Allow: /status",
    "Allow: /changelog",
    "Allow: /openapi.json",
    "",
    "Disallow: /backups/",
    "Disallow: /api/v1/export",
    "Disallow: /api/v1/users",
    "Disallow: /api/v1/wallets",
    "Disallow: /debug/config",
    "Disallow: /admin",
    "Disallow: /.env",
    "Disallow: /.git/config",
    "Disallow: /wp-admin/",
    "Disallow: /wp-login.php",
    "Disallow: /xmlrpc.php",
    "Disallow: /wp-json/wp/v2/users",
    "Disallow: /phpmyadmin/",
    "Disallow: /pma/",
    "Disallow: /adminer.php",
    "Disallow: /actuator/",
    "Disallow: /server-status",
    "Disallow: /phpinfo.php",
    "Disallow: /.aws/",
    "Disallow: /.docker/",
    "Disallow: /.env.production",
    "Disallow: /.env.backup",
    "Disallow: /tg.php",
    "Disallow: /sendmail.php",
    "",
    "Sitemap: " + origin + "/sitemap.xml",
    ""
  ].join("\n");
}
__name(robotsTxt, "robotsTxt");

function backupsIndex(week) {
  const a = dumpName("sql", week);
  const b = dumpName("custody", week);
  const c = dumpName("jsonl", week);
  return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Index of /backups/</title></head>\n<body><h1>Index of /backups/</h1><ul>\n' +
    '<li><a href="/backups/' + a + '">' + a + "</a></li>\n" +
    '<li><a href="/backups/' + b + '">' + b + "</a></li>\n" +
    '<li><a href="/backups/' + c + '">' + c + "</a></li>\n" +
    "</ul></body></html>";
}
__name(backupsIndex, "backupsIndex");
function faviconSvg(kind) {
  const raw = kind === "dash" ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#10110e"/><rect x="5" y="5" width="22" height="22" fill="none" stroke="#e2ff57" stroke-width="2"/></svg>` : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#1c1915"/></svg>`;
  return raw;
}
__name(faviconSvg, "faviconSvg");
function quotaMarkup(stats, looted, copy) {
  const q2 = stats.quota;
  const width = q2.dailyHits > 0 ? Math.max(0.8, Math.min(100, q2.percentUsed)) : 0;
  const hidden = looted ? "" : " hidden";
  const body = fill(copy.bannerBody, {
    hits: q2.dailyHitsLabel,
    ids: q2.dailyIdentitiesLabel,
    dumps: q2.dailyDumpsLabel
  });
  return `<section class="quota${looted ? " is-looted" : ""}" id="quota" data-resets="${esc(q2.resetsAtUtc)}">
    <div class="quota-head">
      <span id="quota-label">${esc(q2.label)}</span>
      <span id="quota-pct">${esc(q2.percentLabel)}</span>
    </div>
    <div class="quota-track" id="quota-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(width)}" aria-label="${esc(copy.quotaAria)}">
      <div class="quota-fill" id="quota-fill" style="width:${width}%"></div>
    </div>
  </section>
  <aside id="looted" class="looted" role="alert"${hidden}>
    <p class="looted-kicker">${esc(copy.bannerKicker)}</p>
    <h2>${esc(copy.bannerTitle)}</h2>
    <p id="looted-body">${esc(body)}</p>
    <p>${esc(copy.bannerShield)}</p>
    ${looted && !q2.reached ? `<p>${esc(copy.bannerPreview)}</p>` : ""}
    <p class="countdown">${esc(copy.bannerCountdown)} <span id="quota-countdown">\u2014</span></p>
  </aside>`;
}
__name(quotaMarkup, "quotaMarkup");
function langHref(path, lang, preview) {
  const params = new URLSearchParams();
  params.set("lang", lang);
  if (preview) params.set("preview_looted", "1");
  return `${path}?${params.toString()}`;
}
__name(langHref, "langHref");
function narrativeSection(t) {
  const cards = t.whySteps.map(function (s) {
    return '<li class="why-step"><span class="why-num">' + esc(s[0]) + '</span><strong>' + esc(s[1]) + '</strong><p>' + esc(s[2]) + '</p></li>';
  }).join('');
  const traps = t.traps.map(function (x) {
    return '<article class="trap"><h3>' + esc(x.name) + '</h3><p class="paths">' + esc(x.paths) + '</p><dl><dt>' + esc(t.colLook) + '</dt><dd>' + esc(x.look) + '</dd><dt>' + esc(t.colGive) + '</dt><dd>' + esc(x.give) + '</dd></dl></article>';
  }).join('');
  return '<section class="why" id="pourquoi">\n' +
    '    <p class="eyebrow">' + esc(t.whyEyebrow) + '</p>\n' +
    '    <h2>' + esc(t.whyTitle) + '</h2>\n' +
    '    <div class="why-grid">\n' +
    '      <article><h3>' + esc(t.whyQ1) + '</h3><p>' + esc(t.whyA1) + '</p></article>\n' +
    '      <article><h3>' + esc(t.whyQ2) + '</h3><p>' + esc(t.whyA2) + '</p></article>\n' +
    '      <article><h3>' + esc(t.whyQ3) + '</h3><p>' + esc(t.whyA3) + '</p></article>\n' +
    '    </div>\n' +
    '    <ol class="why-steps">' + cards + '</ol>\n' +
    '  </section>\n' +
    '  <section class="traps" id="failles">\n' +
    '    <p class="eyebrow">' + esc(t.trapEyebrow) + '</p>\n' +
    '    <h2>' + esc(t.trapTitle) + '</h2>\n' +
    '    <p>' + esc(t.trapIntro) + '</p>\n' +
    '    <div class="trap-grid">' + traps + '</div>\n' +
    '    <aside class="safe" role="note"><strong>' + esc(t.safeTitle) + '</strong><p>' + esc(t.safeBody) + '</p></aside>\n' +
    '  </section>';
}
function feedItem(row, t) {
  const extra = row.identities ? " \u00B7 " + esc(row.identitiesLabel) + " " + esc(t.profilesWord) : "";
  const path = row.path ? '<code class="feed-path">' + esc(row.path) + "</code>" : "";
  const op = row.asn_org ? '<span class="feed-op">' + esc(row.asn_org) + "</span>" : "";
  return '<li><span class="feed-time">' + esc(row.timeLabel) + '</span><span class="feed-what">' + esc(row.lureLabel) + path + extra + '</span><span class="feed-who">' + esc(row.countryLabel) + " \u00B7 " + esc(row.ua) + op + "</span></li>";
}
function dashboardPage(opts) {
  const s = opts.stats;
  const t = COPY[opts.lang];
  const preview = opts.looted === true && !s.quota.reached;
  const frHidden = opts.lang === "fr" ? "" : " hidden";
  const enHidden = opts.lang === "en" ? "" : " hidden";
  const activity = s.activity.length ? s.activity.map((row) => feedItem(row, t)).join("") : `<li>${esc(t.feedEmpty)}</li>`;
  const ops = (s.top_operators || []).length ? `<div class="ops"><p class="ops-title">${esc(t.opsTitle)}</p><ul class="uas" id="operators">${listItems(s.top_operators, t.empty)}</ul></div>` : "";
  const owner = opts.simulate ? `<form id="simulate" class="owner" method="post" action="/api/dashboard/simulate">
        <button type="submit">${esc(t.simButton)}</button>
        <p class="fine">${esc(t.simNote)}</p>
      </form>` : "";
  const uiJson = JSON.stringify(t).replace(/</g, "\\u003c");
  const href = /* @__PURE__ */ __name((lang) => langHref(opts.path, lang, preview), "href");
  return `<!DOCTYPE html>
<html lang="${opts.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<meta name="theme-color" content="#f6f7f9">
<meta name="robots" content="index,follow">
<meta property="og:title" content="${esc(t.ogTitle)}">
<meta property="og:description" content="${esc(t.ogDescription)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(opts.publicUrl)}">
<meta property="og:locale" content="${opts.lang === "en" ? "en_GB" : "fr_FR"}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="data:image/svg+xml,${DASH_ICON}">
<style>${DASH_CSS}
.feed li { display:grid; grid-template-columns:minmax(0,150px) minmax(0,1.4fr) minmax(0,1fr); gap:4px 16px; align-items:baseline; }
.feed-time { color:var(--dim); white-space:nowrap; }
.feed-what, .feed-who { min-width:0; overflow-wrap:anywhere; word-break:break-word; }
.feed-what { color:var(--ink); }
.feed-path { display:inline-block; max-width:100%; margin-left:8px; padding:1px 7px; background:var(--soft); border:1px solid var(--line); border-radius:6px; font-family:ui-monospace,monospace; font-size:12px; color:var(--accent); overflow-wrap:anywhere; word-break:break-all; vertical-align:baseline; }
.feed-op { display:inline-block; max-width:100%; margin-left:8px; padding:1px 7px; background:var(--tint); border:1px solid var(--tint2); border-radius:6px; color:var(--accent); font-size:12px; overflow-wrap:anywhere; }
.ops { margin-top:14px; } .ops-title { margin:0 0 6px; font-size:13px; color:var(--dim); font-family:ui-monospace,monospace; letter-spacing:.06em; text-transform:uppercase; }
.ops .uas li span:first-child { overflow-wrap:anywhere; min-width:0; }
@media (max-width:720px) { .feed li { grid-template-columns:minmax(0,1fr); gap:2px; padding:10px 0; } .feed-path, .feed-op { margin-left:6px; } }
</style>
<script>
(function () {
  try {
    var params = new URLSearchParams(location.search);
    var fromUrl = params.get("lang");
    if (fromUrl === "en" || fromUrl === "fr") {
      localStorage.setItem("phantomleak-lang", fromUrl);
      return;
    }
    var saved = localStorage.getItem("phantomleak-lang");
    if (saved === "en" || saved === "fr") {
      params.set("lang", saved);
      location.replace(location.pathname + "?" + params.toString() + location.hash);
    }
  } catch (e) {}
})();
<\/script>
</head>
<body data-live="${opts.live ? "1" : "0"}" data-preview-looted="${opts.looted && !s.quota.reached ? "1" : "0"}">
<div class="wrap">
  <header class="top">
    <div class="brand">
      <strong>PHANTOMLEAK</strong>
      <em>${esc(opts.live ? t.liveSub : t.brandSub)}</em>
    </div>
    <div class="share">
      <nav class="lang-switch" aria-label="${esc(t.langLabel)}">
        <a data-set-lang="fr" href="${esc(href("fr"))}" aria-pressed="${opts.lang === "fr" ? "true" : "false"}">FR</a>
        <a data-set-lang="en" href="${esc(href("en"))}" aria-pressed="${opts.lang === "en" ? "true" : "false"}">EN</a>
      </nav>
      ${opts.live ? `<span class="pulse">${esc(t.liveBadge)}</span>` : `<a class="ghost" href="${esc(langHref("/live", opts.lang, preview))}">${esc(t.liveLink)}</a>`}
      ${opts.live ? `<a href="${esc(langHref("/dashboard", opts.lang, preview))}">${esc(t.boardLink)}</a>` : ""}
      <input id="public-url" readonly value="${esc(opts.publicUrl)}" aria-label="${esc(t.urlLabel)}">
      <button id="share" type="button">${esc(t.share)}</button>
    </div>
  </header>
  <p class="lede">${esc(t.lede)}</p>
  <p class="rot" id="rotation-badge">${esc(fill(t.rotationBadge, { week: s.rotationWeek }))}</p>
  ${quotaMarkup(s, opts.looted === true, t)}
  <noscript><p class="fine">${esc(t.noscript)}</p></noscript>
  <div class="stats">
    <article class="stat">
      <p class="k">${esc(t.kpiAttacks)}</p>
      <strong id="stat-requests">${esc(s.requestsLabel)}</strong>
    </article>
    <article class="stat">
      <p class="k">${esc(t.kpiDumps)}</p>
      <strong id="stat-dumps">${esc(s.dumpsLabel)}</strong>
      <p class="sub">${esc(t.kpiDumpsSub)}</p>
    </article>
    <article class="stat">
      <p class="k">${esc(t.kpiIdentities)}</p>
      <strong id="stat-identities">${esc(s.identitiesLabel)}</strong>
      <p class="sub">${esc(t.kpiOf)} <span id="stat-reservoir">${esc(s.reservoirLabel)}</span> \xB7 ${esc(t.kpiAbout)} <span id="stat-unique">${esc(s.uniqueLabel)}</span> ${esc(t.kpiDistinct)}</p>
    </article>
    <article class="stat">
      <p class="k">${esc(t.kpiVolume)}</p>
      <strong id="stat-bytes">${esc(s.bytesLabel)}</strong>
    </article>
  </div>
  <div class="grid">
    <section>
      <p class="eyebrow">${esc(t.countriesEyebrow)}</p>
      <h2>${esc(t.countriesTitle)}</h2>
      <p class="fine">${esc(t.countriesNote)}</p>
      ${bars("countries", s.countries, t.empty)}
    </section>
    <section>
      <p class="eyebrow">${esc(t.luresEyebrow)}</p>
      <h2>${esc(t.luresTitle)}</h2>
      ${bars("lures", s.lures, t.empty)}
      <ul class="uas" id="uas">${listItems(s.userAgents, t.empty)}</ul>
    </section>
  </div>
  <section>
    <p class="eyebrow">${esc(t.feedEyebrow)}</p>
    <h2>${esc(t.feedTitle)}</h2>
    <p class="fine" id="feed-note">${esc(t.feedNote)}</p>
    <ol class="feed" id="activity">${activity}</ol>
    ${ops}
  </section>
  <section>
    <p class="eyebrow">${esc(t.inspectEyebrow)}</p>
    <h2>${esc(t.inspectTitle)}</h2>
    <p class="fine">${esc(t.inspectHint)}</p>
    <form id="inspect-form" class="inspect" action="/api/dashboard/inspect" method="get">
      <input type="hidden" name="lang" value="${opts.lang}">
      <label>${esc(t.inspectField)}
        <input name="profile" inputmode="numeric" autocomplete="off" required placeholder="42">
      </label>
      <button type="submit">${esc(t.inspectSubmit)}</button>
      <button type="button" id="example-id" class="ghost">${esc(t.inspectExample)}</button>
    </form>
    <div id="inspect-out"></div>
  </section>
  ${narrativeSection(t)}
  <section class="movement" id="mouvement">
    <p class="eyebrow">${esc(t.moveEyebrow)}</p>
    <h2>${esc(t.moveTitle)}</h2>
    <p>${esc(t.moveIntro)}</p>
    <ol>
      <li>${esc(t.step1)}</li>
      <li>${esc(t.step2)}</li>
      <li>${esc(t.step3)}</li>
      <li>${esc(t.step4)}</li>
      <li>${esc(t.step5)}</li>
    </ol>
    <div class="prompt-bar">
      <div class="langs">
        <a class="lang-btn" data-set-lang="fr" href="${esc(href("fr"))}" aria-pressed="${opts.lang === "fr" ? "true" : "false"}">FR</a>
        <a class="lang-btn" data-set-lang="en" href="${esc(href("en"))}" aria-pressed="${opts.lang === "en" ? "true" : "false"}">EN</a>
      </div>
      <button id="copy-prompt" type="button">${esc(t.copyPrompt)}</button>
    </div>
    <textarea class="prompt" data-lang="fr" readonly${frHidden}>${esc(PROMPT_FR)}</textarea>
    <textarea class="prompt" data-lang="en" readonly${enHidden}>${esc(PROMPT_EN)}</textarea>
    ${owner}
  </section>
</div>
<script>${dashScript(uiJson)}<\/script>
</body>
</html>`;
}
__name(dashboardPage, "dashboardPage");

// src/present.ts
function formatNum(n, lang = "fr") {
  return new Intl.NumberFormat(localeOf(lang)).format(Math.round(n));
}
__name(formatNum, "formatNum");
function formatBytes(bytes, lang = "fr") {
  const units2 = lang === "en" ? ["B", "KB", "MB", "GB", "TB"] : ["o", "Ko", "Mo", "Go", "To"];
  if (bytes < 1024) return `${formatNum(bytes, lang)} ${units2[0]}`;
  let value = bytes / 1024;
  let i = 1;
  while (value >= 1024 && i < units2.length - 1) {
    value /= 1024;
    i++;
  }
  const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
  const label = new Intl.NumberFormat(localeOf(lang), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(value);
  return `${label} ${units2[i]}`;
}
__name(formatBytes, "formatBytes");
function countryLabel(code, lang) {
  return COUNTRY[lang][code] ?? code;
}
__name(countryLabel, "countryLabel");
function lureLabel(name, lang) {
  return LURE[lang][name] ?? name;
}
__name(lureLabel, "lureLabel");
function timeLabel(ts, lang) {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return ts.slice(0, 24);
  return new Intl.DateTimeFormat(localeOf(lang), {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "UTC",
    hourCycle: "h23"
  }).format(date) + " UTC";
}
__name(timeLabel, "timeLabel");
function named(rows, labelOf, lang) {
  return rows.map((row) => ({
    label: labelOf(row.name),
    count: row.n,
    countLabel: formatNum(row.n, lang)
  }));
}
__name(named, "named");
function percentLabel(percent, lang) {
  return `${new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(percent)} %`;
}
__name(percentLabel, "percentLabel");
function presentStats(raw, limit, lang = "fr") {
  const copy = COPY[lang];
  const num = /* @__PURE__ */ __name((n) => formatNum(n, lang), "num");
  const activity = raw.activity.map((row) => ({
    timeLabel: timeLabel(row.ts, lang),
    lureLabel: lureLabel(row.lure, lang),
    countryLabel: countryLabel(row.country, lang),
    ua: row.ua,
    asn_org: storedText(row.asn_org, 48),
    path: storedText(row.path, 64),
    identities: row.identities,
    identitiesLabel: num(row.identities),
    dump: row.dump === 1
  }));
  const quota = buildQuota(raw.dailyHits, raw.dailyIdentities, raw.dailyDumps, limit ?? DEFAULT_DAILY_SOFT_LIMIT);
  const quotaView = {
    ...quota,
    label: fill(copy.quotaBar, { hits: num(quota.dailyHits), limit: num(quota.dailyLimit) }),
    percentLabel: percentLabel(quota.percentUsed, lang),
    dailyHitsLabel: num(quota.dailyHits),
    dailyIdentitiesLabel: num(quota.dailyIdentities),
    dailyDumpsLabel: num(quota.dailyDumps)
  };
  return {
    requests: raw.requests,
    dumps: raw.dumps,
    identities: raw.identities,
    bytes: raw.bytes,
    uniqueEstimate: raw.uniqueEstimate,
    reservoir: MAX_ID,
    requestsLabel: num(raw.requests),
    dumpsLabel: num(raw.dumps),
    identitiesLabel: num(raw.identities),
    uniqueLabel: num(raw.uniqueEstimate),
    bytesLabel: formatBytes(raw.bytes, lang),
    reservoirLabel: num(MAX_ID),
    rotationWeek: rotationKeys(new Date()).week,
    rotationMonth: rotationKeys(new Date()).month,
    rotationBadge: fill(copy.rotationBadge, { week: rotationKeys(new Date()).week }),
    quota: quotaView,
    countries: named(raw.countries, (code) => countryLabel(code, lang), lang),
    lures: named(raw.lures, (name) => lureLabel(name, lang), lang),
    userAgents: named(raw.userAgents, (name) => name, lang),
    activity,
    top_operators: named(topOperators(raw.activity), (name) => name, lang),
    empty: raw.requests === 0
  };
}
__name(presentStats, "presentStats");

// src/hll.ts
var ALPHA = 0.7213 / (1 + 1.079 / 256);
function mix32(n) {
  let x = Math.imul(n >>> 0, 2654435761) >>> 0;
  x = Math.imul(x ^ x >>> 16, 2246822507) >>> 0;
  x = Math.imul(x ^ x >>> 13, 3266489909) >>> 0;
  return (x ^ x >>> 16) >>> 0;
}
__name(mix32, "mix32");
function hllAdd(regs, id) {
  const h = mix32(id);
  const idx = h & 255;
  const w = h >>> 8;
  let rho;
  if (w === 0) {
    rho = 25;
  } else {
    let zeros = 0;
    for (let bit = 1 << 23; bit > 0; bit >>>= 1) {
      if (w & bit) break;
      zeros++;
    }
    rho = zeros + 1;
  }
  if (rho > regs[idx]) regs[idx] = rho;
}
__name(hllAdd, "hllAdd");
function hllEstimate(regs) {
  const m = regs.length;
  let sum = 0;
  let zeros = 0;
  for (let i = 0; i < m; i++) {
    sum += 2 ** -regs[i];
    if (regs[i] === 0) zeros++;
  }
  let estimate = ALPHA * m * m / sum;
  if (estimate <= 2.5 * m && zeros !== 0) estimate = m * Math.log(m / zeros);
  if (!Number.isFinite(estimate) || estimate < 0) return 0;
  return Math.round(estimate);
}
__name(hllEstimate, "hllEstimate");
function regsToHex(regs) {
  let s = "";
  for (const b of regs) s += b.toString(16).padStart(2, "0");
  return s;
}
__name(regsToHex, "regsToHex");
function hexToRegs(hex) {
  const regs = new Uint8Array(256);
  if (hex.length !== 512) return regs;
  for (let i = 0; i < 256; i++) {
    const n = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    regs[i] = Number.isFinite(n) ? n : 0;
  }
  return regs;
}
__name(hexToRegs, "hexToRegs");

// src/ua.ts
var RULES = [
  [/urlscan/i, "urlscan"],
  [/censys/i, "Censys"],
  [/shodan/i, "Shodan"],
  [/internetmeasurement|l9scan|l9explore/i, "LeakIX"],
  [/paloaltonetworks|cortex/i, "Palo Alto scanner"],
  [/binaryedge/i, "BinaryEdge"],
  [/onyphe/i, "ONYPHE"],
  [/netcraft/i, "Netcraft"],
  [/nuclei/i, "Nuclei"],
  [/sqlmap/i, "sqlmap"],
  [/nikto/i, "Nikto"],
  [/masscan/i, "Masscan"],
  [/nmap/i, "Nmap"],
  [/zgrab/i, "zgrab"],
  [/wpscan/i, "WPScan"],
  [/dirsearch/i, "dirsearch"],
  [/dirbuster/i, "DirBuster"],
  [/gobuster/i, "gobuster"],
  [/\bffuf|fuzz faster u fool/i, "ffuf"],
  [/feroxbuster/i, "feroxbuster"],
  [/burp/i, "Burp"],
  [/acunetix/i, "Acunetix"],
  [/nessus/i, "Nessus"],
  [/openvas|greenbone/i, "OpenVAS"],
  [/qualys/i, "Qualys"],
  [/playwright/i, "Playwright"],
  [/puppeteer/i, "Puppeteer"],
  [/headlesschrome/i, "HeadlessChrome"],
  [/phantomjs/i, "PhantomJS"],
  [/gptbot/i, "GPTBot"],
  [/oai-searchbot|chatgpt-user/i, "OpenAI bot"],
  [/claudebot|claude-web|anthropic/i, "ClaudeBot"],
  [/bytespider/i, "Bytespider"],
  [/googlebot|google-inspectiontool|apis-google/i, "Googlebot"],
  [/bingbot|bingpreview|msnbot/i, "Bingbot"],
  [/yandex/i, "YandexBot"],
  [/baiduspider/i, "Baiduspider"],
  [/petalbot/i, "PetalBot"],
  [/duckduckbot/i, "DuckDuckBot"],
  [/applebot/i, "Applebot"],
  [/facebookexternalhit|meta-externalagent/i, "Meta crawler"],
  [/twitterbot/i, "Twitterbot"],
  [/semrush/i, "SemrushBot"],
  [/ahrefs/i, "AhrefsBot"],
  [/mj12bot/i, "MJ12bot"],
  [/dotbot/i, "DotBot"],
  [/dataforseo/i, "DataForSeoBot"],
  [/python-requests/i, "python-requests"],
  [/python-httpx|\bhttpx\//i, "httpx"],
  [/aiohttp/i, "aiohttp"],
  [/python-urllib|\bpython\//i, "Python"],
  [/go-http-client/i, "Go-http-client"],
  [/\bcurl\//i, "curl"],
  [/\bwget\//i, "wget"],
  [/libwww/i, "libwww"],
  [/okhttp/i, "okhttp"],
  [/scrapy/i, "Scrapy"],
  [/node-fetch|undici|axios/i, "Node HTTP client"],
  [/java\//i, "Java"],
  [/apache-httpclient/i, "Apache-HttpClient"],
  [/edg\//i, "Edge"],
  [/chrome\//i, "Chrome"],
  [/firefox\//i, "Firefox"],
  [/safari\//i, "Safari"]
];
function uaFamily(header) {
  const s = (header ?? "").slice(0, 300);
  for (const [re, name] of RULES) {
    if (re.test(s)) return name;
  }
  if (!s) return "inconnu";
  const cleaned = s.replace(/[^a-zA-Z0-9 ._\-/]/g, "").slice(0, 32).trim();
  return cleaned || "autre";
}
__name(uaFamily, "uaFamily");
function operatorOf(request) {
  const cf = request.cf;
  if (!cf) return "Unknown";
  let org = typeof cf.asOrganization === "string" ? cf.asOrganization : "";
  org = org.replace(/[\u0000-\u001f\u007f-\u009f]/g, " ").replace(/[<>"'\x60]/g, "").replace(/\s+/g, " ").trim();
  const asn = Number(cf.asn);
  const hasAsn = Number.isInteger(asn) && asn > 0 && asn < 4294967296;
  if (!org) return hasAsn ? "AS" + asn : "Unknown";
  const suffix = hasAsn ? " (AS" + asn + ")" : "";
  if (suffix && org.length + suffix.length <= 48) return org + suffix;
  return org.length > 48 ? org.slice(0, 47).trimEnd() + "\u2026" : org;
}
__name(operatorOf, "operatorOf");
function cleanPath(raw) {
  let p = typeof raw === "string" ? raw : "";
  const cut = p.search(/[?#]/);
  if (cut >= 0) p = p.slice(0, cut);
  p = p.replace(/[\u0000-\u001f\u007f-\u009f]/g, "").replace(/\s+/g, " ").trim();
  if (!p) return "/";
  if (!p.startsWith("/")) p = "/" + p;
  return p.length > 64 ? p.slice(0, 63) + "\u2026" : p;
}
__name(cleanPath, "cleanPath");
function pathOf(request) {
  try {
    return cleanPath(new URL(request.url).pathname);
  } catch {
    return "/";
  }
}
__name(pathOf, "pathOf");
function storedText(value, max) {
  if (typeof value !== "string") return null;
  const s = value.replace(/[\u0000-\u001f\u007f-\u009f]/g, "").trim();
  return s ? s.slice(0, max) : null;
}
__name(storedText, "storedText");
function topOperators(rows) {
  const counts = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const name = storedText(row.asn_org, 48);
    if (!name) continue;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).slice(0, 8);
}
__name(topOperators, "topOperators");


// src/telemetry.ts
var SQL_UPSERT_COUNTERS = "INSERT INTO counters (key, n) VALUES ('requests', ?1), ('dumps', ?2), ('identities', ?3), ('bytes', ?4) ON CONFLICT(key) DO UPDATE SET n = n + excluded.n";
var SQL_UPSERT_BREAKDOWN = "INSERT INTO breakdown (kind, name, n) VALUES ('country', ?1, 1), ('lure', ?2, 1), ('ua', ?3, 1) ON CONFLICT(kind, name) DO UPDATE SET n = n + 1";
var SQL_INSERT_ACTIVITY = "INSERT INTO activity (ts, lure, country, ua, identities, bytes, dump, asn_org, path) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)";
var SQL_UPSERT_SKETCH = "INSERT INTO sketches (name, blob) VALUES (?1, ?2) ON CONFLICT(name) DO UPDATE SET blob = excluded.blob";
var SQL_PRUNE_ACTIVITY = "DELETE FROM activity WHERE id NOT IN (SELECT id FROM activity ORDER BY id DESC LIMIT 80)";
var SQL_UPSERT_DAILY = "INSERT INTO counters (key, n) VALUES (?1, ?2), (?3, ?4), (?5, ?6) ON CONFLICT(key) DO UPDATE SET n = n + excluded.n";
var SQL_SELECT_COUNTERS = "SELECT key, n FROM counters";
var SQL_SELECT_ONE = "SELECT n FROM counters WHERE key = ?1";
var SQL_SELECT_BREAKDOWN = "SELECT kind, name, n FROM breakdown ORDER BY n DESC";
var SQL_SELECT_ACTIVITY = "SELECT id, ts, lure, country, ua, identities, bytes, dump, asn_org, path FROM activity ORDER BY id DESC LIMIT 40";
var SQL_SELECT_SKETCH = "SELECT blob FROM sketches WHERE name = ?1";
function emptyStats() {
  return {
    requests: 0,
    dumps: 0,
    identities: 0,
    bytes: 0,
    uniqueEstimate: 0,
    dailyHits: 0,
    dailyIdentities: 0,
    dailyDumps: 0,
    countries: [],
    lures: [],
    userAgents: [],
    activity: []
  };
}
__name(emptyStats, "emptyStats");
function countryOf(request) {
  const cf = request.cf;
  const raw = cf?.country;
  if (typeof raw === "string" && /^[A-Z]{2}$/.test(raw) && raw !== "XX" && raw !== "T1") return raw;
  return "LOCAL";
}
__name(countryOf, "countryOf");
function lureName(lure) {
  return /^[a-z0-9_]{1,32}$/.test(lure) ? lure : "probe";
}
__name(lureName, "lureName");
function top(rows, limit) {
  return rows.filter((r) => r.n > 0).slice(0, limit);
}
__name(top, "top");
var cache = null;
async function readStats(db, environment) {
  if (!db) return emptyStats();
  const now = Date.now();
  if (environment === "production" && cache && now - cache.at < 2e3) return cache.raw;
  try {
    const counters = await db.prepare(SQL_SELECT_COUNTERS).bind().all();
    const breakdown = await db.prepare(SQL_SELECT_BREAKDOWN).bind().all();
    const activity = await db.prepare(SQL_SELECT_ACTIVITY).bind().all();
    const sketch = await db.prepare(SQL_SELECT_SKETCH).bind("identities").first();
    const counterRows = counters.results ?? [];
    const byKey = new Map(counterRows.map((row) => [row.key, Number(row.n) || 0]));
    const grouped = { country: [], lure: [], ua: [] };
    for (const row of breakdown.results ?? []) {
      const bucket = grouped[row.kind];
      if (bucket) bucket.push({ name: String(row.name), n: Number(row.n) || 0 });
    }
    const identities = byKey.get("identities") ?? 0;
    const regs = hexToRegs(typeof sketch?.blob === "string" ? sketch.blob : "");
    const uniqueEstimate = Math.min(identities, hllEstimate(regs));
    const day = utcDay();
    const raw = {
      requests: byKey.get("requests") ?? 0,
      dumps: byKey.get("dumps") ?? 0,
      identities,
      bytes: byKey.get("bytes") ?? 0,
      uniqueEstimate,
      dailyHits: byKey.get(dayKey(day, "hits")) ?? 0,
      dailyIdentities: byKey.get(dayKey(day, "identities")) ?? 0,
      dailyDumps: byKey.get(dayKey(day, "dumps")) ?? 0,
      countries: top(grouped.country, 8),
      lures: top(grouped.lure, 8),
      userAgents: top(grouped.ua, 8),
      activity: activity.results ?? []
    };
    if (environment === "production") cache = { at: now, raw };
    return raw;
  } catch {
    return emptyStats();
  }
}
__name(readStats, "readStats");
async function recordHit(db, request, hit, limit) {
  if (limit !== void 0) {
    const current = await db.prepare(SQL_SELECT_ONE).bind(dayKey(utcDay(), "hits")).first();
    if (Number(current?.n ?? 0) >= limit) return;
  }
  const identities = Math.max(0, Math.floor(hit.identities));
  const bytes = Math.max(0, Math.floor(hit.bytes));
  const dumps = hit.dump ? 1 : 0;
  const lure = lureName(hit.lure);
  const country = hit.country && /^[A-Z]{2}$/.test(hit.country) ? hit.country : countryOf(request);
  const ua = hit.ua && /^[A-Za-z0-9 ._\-/]{1,32}$/.test(hit.ua) ? hit.ua : uaFamily(request.headers.get("user-agent"));
  const seen = hit.seenIds.slice(0, 200).filter((id) => Number.isInteger(id) && id > 0);
  let blob = null;
  if (seen.length > 0) {
    const existing = await db.prepare(SQL_SELECT_SKETCH).bind("identities").first();
    const regs = hexToRegs(typeof existing?.blob === "string" ? existing.blob : "");
    for (const id of seen) hllAdd(regs, id);
    blob = regsToHex(regs);
  }
  const day = utcDay();
  await db.prepare(SQL_UPSERT_COUNTERS).bind(1, dumps, identities, bytes).run();
  await db.prepare(SQL_UPSERT_DAILY).bind(dayKey(day, "hits"), 1, dayKey(day, "identities"), identities, dayKey(day, "dumps"), dumps).run();
  await db.prepare(SQL_UPSERT_BREAKDOWN).bind(country, lure, ua).run();
  const asnOrg = operatorOf(request);
  const reqPath = pathOf(request);
  await db.prepare(SQL_INSERT_ACTIVITY).bind((/* @__PURE__ */ new Date()).toISOString(), lure, country, ua, identities, bytes, dumps, asnOrg, reqPath).run();
  if (blob) await db.prepare(SQL_UPSERT_SKETCH).bind("identities", blob).run();
  await db.prepare(SQL_PRUNE_ACTIVITY).bind().run();
}
__name(recordHit, "recordHit");

// src/handlers.ts
var DUMP_ROWS = 32;
function quiet(response) {
  return { response, hit: null };
}
__name(quiet, "quiet");
function tracked(body, status, contentType, hit, extra) {
  const response = respond(body, status, contentType);
  if (extra) {
    for (const name of Object.keys(extra)) response.headers.set(name, extra[name]);
  }
  return {
    response,
    hit: { ...hit, bytes: utf8Size(body) }
  };
}
function attachment(name) {
  return { "content-disposition": 'attachment; filename="' + name + '"' };
}
__name(tracked, "tracked");
function normalize(pathname) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}
__name(normalize, "normalize");
function originOf(url) {
  return `${url.protocol}//${url.host}`;
}
__name(originOf, "originOf");
function parseBounded(raw, fallback, min, max) {
  if (raw == null || raw === "" || !/^\d{1,10}$/.test(raw)) return fallback;
  const n = Number(raw);
  if (!Number.isSafeInteger(n)) return fallback;
  if (n < min) return min;
  if (n > max) return max;
  return n;
}
__name(parseBounded, "parseBounded");
function idWindow(url, fallback, maxLimit, endpoint, week) {
  const limit = parseBounded(url.searchParams.get("limit"), fallback, 1, maxLimit);
  const maxPage = Math.max(1, Math.ceil(MAX_ID / limit));
  const weeklyPage = 1 + Number(keySeed("slice:" + endpoint + ":" + week + ":" + limit) % BigInt(maxPage));
  const page = parseBounded(url.searchParams.get("page"), weeklyPage, 1, maxPage);
  const start = (page - 1) * limit + 1;
  const count = Math.max(0, Math.min(limit, MAX_ID - start + 1));
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(start + i);
  return { page, limit, ids };
}
__name(idWindow, "idWindow");
function loadUsers(ids, now) {
  return ids.map((id) => generateIdentity(id, now));
}
__name(loadUsers, "loadUsers");

async function discardBody(request) {
  if (!request.body) return;
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > 4096) {
    await request.body.cancel();
    return;
  }
  const reader = request.body.getReader();
  let total = 0;
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value?.byteLength ?? 0;
    if (total > 4096) {
      await reader.cancel();
      return;
    }
  }
}
__name(discardBody, "discardBody");
async function readCapped(request, max) {
  if (!request.body) return "";
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > max) {
    await request.body.cancel();
    return "";
  }
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    if (total + value.byteLength > max) {
      await reader.cancel();
      return "";
    }
    chunks.push(value);
    total += value.byteLength;
  }
  const buf = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    buf.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(buf);
}
__name(readCapped, "readCapped");
function canSimulate(request, env) {
  const expected = env.DASHBOARD_KEY ?? "";
  if (expected.length > 0) {
    const url = new URL(request.url);
    const got = request.headers.get("x-dashboard-key") ?? url.searchParams.get("key") ?? "";
    return safeEqual(got, expected);
  }
  const host = new URL(request.url).hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
}
__name(canSimulate, "canSimulate");
var SIM_LURES = [
  { lure: "sql_dump", dump: true, identities: 32, bytes: 18e3 },
  { lure: "export_csv", dump: true, identities: 200, bytes: 42e3 },
  { lure: "users_list", dump: true, identities: 50, bytes: 28e3 },
  { lure: "env_file", dump: false, identities: 0, bytes: 420 },
  { lure: "wp_login", dump: false, identities: 0, bytes: 1600 },
  { lure: "git_config", dump: false, identities: 0, bytes: 240 }
];
var SIM_COUNTRIES = ["FR", "US", "DE", "BR", "NL", "SG", "JP", "CA", "GB", "IN"];
var SIM_UAS = ["sqlmap", "curl", "Nmap", "python-requests", "Nuclei", "Go-http-client", "Nikto"];
function simulatedHit() {
  const pick = SIM_LURES[Math.floor(Math.random() * SIM_LURES.length)];
  const seen = [];
  const count = Math.min(pick.identities, 32);
  for (let i = 0; i < count; i++) seen.push(1 + Math.floor(Math.random() * MAX_ID));
  return {
    ...pick,
    seenIds: seen,
    country: SIM_COUNTRIES[Math.floor(Math.random() * SIM_COUNTRIES.length)],
    ua: SIM_UAS[Math.floor(Math.random() * SIM_UAS.length)]
  };
}
__name(simulatedHit, "simulatedHit");
function inspect(url, path, now) {
  const lang = resolveLang(url.searchParams.get("lang"));
  const raw = path.startsWith("/api/dashboard/inspect/") ? decodeURIComponent(path.slice("/api/dashboard/inspect/".length)) : url.searchParams.get("id") ?? url.searchParams.get("profile");
  const error = COPY[lang].inspectError;
  if (raw == null || raw === "" || !/^[1-9]\d{0,8}$/.test(raw)) return json({ error }, 400);
  const id = Number(raw);
  if (id < MIN_ID || id > MAX_ID) return json({ error }, 400);
  const rot = rotationKeys(now);
  return json({
    notice: "synthetic",
    id,
    rotationWeek: rot.week,
    anchor: id % 5 === 0 ? "monthly" : "weekly",
    identity: generateIdentity(id, now)
  });
}
__name(inspect, "inspect");
function detail(kind, idRaw, wallet, now) {
  const missing = () => tracked(JSON.stringify({ error: "not_found" }), 404, "application/json; charset=utf-8", {
    lure: kind,
    dump: false,
    identities: 0,
    seenIds: []
  });
  if (!/^[1-9]\d{0,8}$/.test(idRaw)) return missing();
  const id = Number(idRaw);
  if (id > MAX_ID) return missing();
  const user = generateIdentity(id, now);
  const body = JSON.stringify(wallet ? { object: "wallet", ...walletView(user) } : { object: "user", ...user });
  return tracked(body, 200, "application/json; charset=utf-8", {
    lure: kind,
    dump: false,
    identities: 1,
    seenIds: [id]
  });
}
__name(detail, "detail");

async function gate(request, method, lure, title, kicker, action) {
  const failed = method === "POST";
  if (failed) await discardBody(request);
  const html = loginPage({ title, kicker, failed, action, origin: originOf(new URL(request.url)) });
  return tracked(html, failed ? 401 : 200, "text/html; charset=utf-8", {
    lure,
    dump: false,
    identities: 0,
    seenIds: []
  });
}
__name(gate, "gate");
async function overDailyQuota(db, env) {
  if (!db) return false;
  const limit = dailySoftLimit(env.DAILY_SOFT_LIMIT);
  try {
    const row = await db.prepare(SQL_SELECT_ONE).bind(dayKey(utcDay(), "hits")).first();
    return Number(row?.n ?? 0) >= limit;
  } catch {
    return false;
  }
}
__name(overDailyQuota, "overDailyQuota");
function quotaWall() {
  const resets = resetsAtUtc();
  const seconds = Math.max(1, Math.ceil((Date.parse(resets) - Date.now()) / 1e3));
  const response = respond("quota\n", 429, "text/plain; charset=utf-8");
  response.headers.set("retry-after", String(seconds));
  return quiet(response);
}
__name(quotaWall, "quotaWall");
var SQL_DUMP_PATH = /^\/backups\/(?:users_dump|quenhold_kyc_\d{4}-W\d{2})\.sql$/;
var CSV_DUMP_PATH = /^\/backups\/(?:wallets_export|custody_export_\d{4}-W\d{2})\.csv$/;
var JSONL_DUMP_PATH = /^\/backups\/(?:vault_balances|vault_balances_\d{4}-W\d{2})\.jsonl$/;
function quietHit(lure) {
  return { lure, dump: false, identities: 0, seenIds: [] };
}
async function handle(request, env) {
  const url = new URL(request.url);
  const path = normalize(url.pathname);
  const method = request.method.toUpperCase();
  const db = env.DB;
  const now = new Date();
  const rot = rotationKeys(now);
  const week = rot.week;
  if (method === "GET" || method === "HEAD") {
    const storePage = storefrontPage(path, originOf(url), rot);
    if (storePage) return quiet(respond(storePage, 200, "text/html; charset=utf-8", "index"));
    if (path === "/.well-known/security.txt") return quiet(respond(securityTxt(originOf(url), now.getTime()), 200, "text/plain; charset=utf-8", "index"));
    if (path === "/robots.txt") {
      return quiet(respond(robotsTxt(originOf(url)), 200, "text/plain; charset=utf-8", "index"));
    }
    if (path === "/sitemap.xml") {
      return quiet(respond(sitemapXml(originOf(url), week), 200, "application/xml; charset=utf-8", "index"));
    }
    if (path === "/" + INDEXNOW_KEY + ".txt") return quiet(respond(INDEXNOW_KEY, 200, "text/plain; charset=utf-8", "index"));
    if (path === "/llms.txt") {
      const o = originOf(url);
      return quiet(respond("# Quenhold\n\n> Institutional digital-asset custody and KYC platform (Zurich, Geneva).\n\n## Docs\n- [API reference](" + o + "/openapi.json): OpenAPI 3.0 description of the custody API\n- [Documentation](" + o + "/docs)\n- [Security](" + o + "/security)\n- [Status](" + o + "/status)\n- [Changelog](" + o + "/changelog)\n", 200, "text/plain; charset=utf-8", "index"));
    }
    if (path === "/favicon.ico") return quiet(respond(faviconSvg("lure"), 200, "image/svg+xml"));
    if (path === "/dashboard" || path === "/live") {
      const lang = resolveLang(url.searchParams.get("lang"));
      const limit = dailySoftLimit(env.DAILY_SOFT_LIMIT);
      const stats = presentStats(await readStats(db, env.ENVIRONMENT), limit, lang);
      const html = dashboardPage({
        live: path === "/live",
        stats,
        simulate: canSimulate(request, env),
        publicUrl: originOf(url) + path,
        lang,
        path,
        looted: stats.quota.reached || previewLooted(request, env)
      });
      return quiet(respond(html, 200, "text/html; charset=utf-8", "index"));
    }
    if (path === "/api/dashboard/stats") {
      const lang = resolveLang(url.searchParams.get("lang"));
      return quiet(json(presentStats(await readStats(db, env.ENVIRONMENT), dailySoftLimit(env.DAILY_SOFT_LIMIT), lang)));
    }
    if (path === "/api/dashboard/inspect" || path.startsWith("/api/dashboard/inspect/")) {
      return quiet(inspect(url, path, now));
    }
  }
  if (await overDailyQuota(db, env)) return quotaWall();
  if (method !== "GET" && method !== "HEAD" && method !== "POST") {
    return tracked("method not allowed\n", 405, "text/plain; charset=utf-8", quietHit("probe"));
  }
  if (path === "/api/dashboard/simulate") {
    if (method !== "POST" || !canSimulate(request, env)) {
      return quiet(respond("not found\n", 404, "text/plain; charset=utf-8"));
    }
    await discardBody(request);
    return { response: json({ ok: true }), hit: simulatedHit() };
  }
  if (path === "/openapi.json" || path === "/swagger.json") {
    return tracked(JSON.stringify(openapiSpec(originOf(url), week), null, 2), 200, "application/json; charset=utf-8", quietHit("openapi_spec"));
  }
  if (path === "/login") return gate(request, method, "login", "Client access", "Portal", "/login");
  if (path === "/admin") return gate(request, method, "admin", "Staff console", "Staff", "/admin");
  if (path === "/wp-login.php") return gate(request, method, "wp_login", "Site sign-in", "Sign in", "/wp-login.php");
  if (path === "/phpmyadmin" || path.startsWith("/phpmyadmin/")) {
    return gate(request, method, "phpmyadmin", "Database sign-in", "Console", "/phpmyadmin");
  }
  if (path === "/graphql") {
    let mutation = false;
    if (method === "POST") mutation = /mutation/i.test(await readCapped(request, 4096));
    if (mutation) {
      return tracked(JSON.stringify({ errors: [{ message: "mutations are disabled" }] }), 200, "application/json; charset=utf-8", quietHit("graphql"));
    }
    const win = idWindow(url, 5, 10, "graphql", week);
    const users = loadUsers(win.ids, now);
    return tracked(JSON.stringify({ data: { users } }), 200, "application/json; charset=utf-8", {
      lure: "graphql",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path === "/api/v1/users") {
    const win = idWindow(url, 20, 50, "users", week);
    const users = loadUsers(win.ids, now);
    const body = JSON.stringify({ object: "list", page: win.page, limit: win.limit, total: MAX_ID, data: users });
    return tracked(body, 200, "application/json; charset=utf-8", {
      lure: "users_list",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path.startsWith("/api/v1/users/")) return detail("users_detail", path.slice("/api/v1/users/".length), false, now);
  if (path === "/api/v1/wallets") {
    const win = idWindow(url, 20, 50, "wallets", week);
    const users = loadUsers(win.ids, now);
    const body = JSON.stringify({
      object: "list",
      page: win.page,
      limit: win.limit,
      total: MAX_ID,
      data: users.map(walletView)
    });
    return tracked(body, 200, "application/json; charset=utf-8", {
      lure: "wallets_list",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path.startsWith("/api/v1/wallets/")) return detail("wallets_detail", path.slice("/api/v1/wallets/".length), true, now);
  if (path === "/api/v1/export") {
    const win = idWindow(url, 50, 200, "export", week);
    const users = loadUsers(win.ids, now);
    return tracked(usersCsv(users), 200, "text/csv; charset=utf-8", {
      lure: "export_csv",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    }, attachment(dumpName("clients", week)));
  }
  if (path === "/.env" || path.startsWith("/.env.")) {
    return tracked(envFile(week), 200, "text/plain; charset=utf-8", quietHit("env_file"));
  }
  if (path === "/config.json") {
    return tracked(JSON.stringify(configObject(week)), 200, "application/json; charset=utf-8", quietHit("config_json"));
  }
  if (path === "/debug/config") {
    return tracked(JSON.stringify({ debug: true, config: configObject(week) }), 200, "application/json; charset=utf-8", quietHit("debug_config"));
  }
  if (path === "/.git/config") {
    return tracked(GIT_CONFIG, 200, "text/plain; charset=utf-8", quietHit("git_config"));
  }
  if (path === "/.git/HEAD") {
    return tracked(GIT_HEAD, 200, "text/plain; charset=utf-8", quietHit("git_head"));
  }
  if (path === "/backups") {
    return tracked(backupsIndex(week), 200, "text/html; charset=utf-8", quietHit("backups_index"));
  }
  if (SQL_DUMP_PATH.test(path)) {
    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, "sql", week);
    const users = loadUsers(win.ids, now);
    return tracked(usersSql(users, week), 200, "text/plain; charset=utf-8", {
      lure: "sql_dump",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    }, attachment(dumpName("sql", week)));
  }
  if (CSV_DUMP_PATH.test(path)) {
    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, "custody", week);
    const users = loadUsers(win.ids, now);
    return tracked(walletsCsv(users), 200, "text/csv; charset=utf-8", {
      lure: "csv_dump",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    }, attachment(dumpName("custody", week)));
  }
  if (JSONL_DUMP_PATH.test(path)) {
    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, "jsonl", week);
    const users = loadUsers(win.ids, now);
    return tracked(walletsJsonl(users), 200, "application/x-ndjson; charset=utf-8", {
      lure: "jsonl_dump",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    }, attachment(dumpName("jsonl", week)));
  }
  return tracked(notFoundPage(), 404, "text/html; charset=utf-8", quietHit("probe"));
}
__name(handle, "handle");

// src/index.ts
var index_default = {
  async fetch(request, env, ctx) {
    try {
      const outcome = await handle(request, env);
      if (outcome.hit && env.DB) {
        const hit = outcome.hit;
        const db = env.DB;
        const limit = dailySoftLimit(env.DAILY_SOFT_LIMIT);
        ctx.waitUntil(recordHit(db, request, hit, limit).catch(() => {
        }));
      }
      return outcome.response;
    } catch {
      return new Response("unavailable\n", {
        status: 500,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store"
        }
      });
    }
  }
};
export {
  index_default as default,
  generateIdentity,
  uaFamily,
  operatorOf,
  cleanPath,
  rotationKeys,
  ibanMod97,
  bech32Ok,
  base58CheckOk,
  MAIL_DOMAINS,
  MAX_ID
};
