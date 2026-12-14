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
    csv_export: "Export CSV",
    combo_list: "Liste combo email:mot de passe",
    fullz_sheet: "Fiches clients complètes",
    cards_dump: "Liste de cartes bancaires",
    wallet_backup: "Sauvegarde de portefeuilles",
    jsonl_export: "Export JSONL",
    api_export: "Export API / JSON",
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
    wp_xmlrpc: "XML-RPC WordPress",
    wp_config: "wp-config.php.bak",
    wp_users: "API utilisateurs WordPress",
    aws_creds: "Identifiants AWS",
    docker_config: "Configuration Docker",
    npmrc: ".npmrc",
    phpinfo: "phpinfo()",
    actuator_env: "Actuator /env",
    actuator_health: "Actuator /health",
    server_status: "server-status",
    ds_store: ".DS_Store",
    debug_vars: "debug/vars",
    phish_tg: "Kit Telegram",
    phish_mail: "Kit d’envoi de mail",
    adminer: "Adminer",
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
    csv_export: "CSV export",
    combo_list: "email:password combo list",
    fullz_sheet: "Full-profile sheets",
    cards_dump: "Card dump",
    wallet_backup: "Wallet backups",
    jsonl_export: "JSONL export",
    api_export: "API / JSON export",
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
    wp_xmlrpc: "WordPress XML-RPC",
    wp_config: "wp-config.php.bak",
    wp_users: "WordPress users API",
    aws_creds: "AWS credentials",
    docker_config: "Docker config",
    npmrc: ".npmrc",
    phpinfo: "phpinfo()",
    actuator_env: "Actuator /env",
    actuator_health: "Actuator /health",
    server_status: "server-status",
    ds_store: ".DS_Store",
    debug_vars: "debug/vars",
    phish_tg: "Telegram kit",
    phish_mail: "Mail-sender kit",
    adminer: "Adminer",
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
  if (kind === "combo") return "quenhold_combo_" + week + ".txt";
  if (kind === "cards") return "quenhold_cards_" + week + ".txt";
  if (kind === "fullz") return "customers_fullz_" + week + ".txt";
  if (kind === "wallet") return "wallet_backups_" + week + ".txt";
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
    "/backups/" + dumpName("jsonl", week),
    "/backups/" + dumpName("combo", week),
    "/backups/" + dumpName("fullz", week),
    "/backups/" + dumpName("cards", week),
    "/backups/" + dumpName("wallet", week)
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
var DASH_ICON = encodeURIComponent("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\"><rect width=\"32\" height=\"32\" rx=\"6\" fill=\"#0f5c52\"/><text x=\"16\" y=\"23\" text-anchor=\"middle\" font-size=\"20\" font-weight=\"700\" fill=\"#ffffff\" font-family=\"Georgia,serif\">P</text></svg>");
var LURE_CSS = ":root { --ink:#0f1b2d; --muted:#4b5a70; --line:#dde3ec; --bg:#f6f8fb; --card:#ffffff; --accent:#1f4fd8; --ok:#0d7a4a; }\n* { box-sizing:border-box; }\nhtml { background:var(--bg); color:var(--ink); }\nbody { margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; line-height:1.55; }\na { color:var(--accent); }\n:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }\n.skip { position:absolute; left:-999px; } .skip:focus { left:12px; top:12px; background:#fff; padding:8px; z-index:9; }\n.nav { position:sticky; top:0; z-index:5; display:flex; align-items:center; gap:24px; padding:14px 28px; background:rgba(255,255,255,.96); border-bottom:1px solid var(--line); }\n.wordmark { font-weight:700; font-size:1.25rem; letter-spacing:-.02em; color:var(--ink); text-decoration:none; display:flex; flex-direction:column; line-height:1.1; }\n.wordmark span { font-size:.62rem; font-weight:500; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); }\n.nav nav { display:flex; gap:20px; flex:1; flex-wrap:wrap; }\n.nav nav a { color:var(--muted); text-decoration:none; font-size:.95rem; padding:4px 0; border-bottom:2px solid transparent; }\n.nav nav a:hover, .nav nav a[aria-current=page] { color:var(--ink); border-bottom-color:var(--accent); }\nmain { max-width:1040px; margin:0 auto; padding:48px 24px 72px; }\n.hero { padding:24px 0 36px; }\n.eyebrow { font-size:.78rem; font-weight:600; letter-spacing:.14em; text-transform:uppercase; color:var(--accent); margin:0 0 10px; }\nh1 { font-size:clamp(2rem,4.6vw,3.2rem); line-height:1.1; letter-spacing:-.03em; margin:0 0 16px; max-width:20ch; }\nh2 { font-size:1.35rem; letter-spacing:-.01em; margin:28px 0 8px; }\n.deck { font-size:1.15rem; color:var(--muted); max-width:46rem; }\n.actions { display:flex; gap:18px; align-items:center; flex-wrap:wrap; margin-top:22px; }\n.button { display:inline-block; background:var(--accent); color:#fff; padding:11px 20px; border:0; border-radius:6px; text-decoration:none; font-weight:600; cursor:pointer; font-size:1rem; }\n.button.small { padding:8px 14px; font-size:.9rem; }\n.textlink { font-weight:600; text-decoration:none; }\n.metrics { display:grid; grid-template-columns:repeat(4,1fr); gap:1px; background:var(--line); border:1px solid var(--line); border-radius:8px; overflow:hidden; margin:12px 0 36px; }\n.metrics div { background:var(--card); padding:20px; } .metrics strong { display:block; font-size:1.8rem; letter-spacing:-.02em; } .metrics span { color:var(--muted); font-size:.88rem; }\n.cards { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; margin:12px 0 36px; }\n.cards article { background:var(--card); border:1px solid var(--line); border-radius:8px; padding:22px; } .cards h2 { margin-top:0; }\n.split { display:grid; grid-template-columns:1fr 1fr; gap:28px; align-items:start; margin:24px 0; }\n.code { background:#0f1b2d; color:#dbe6ff; padding:16px 18px; border-radius:8px; overflow:auto; font-size:.85rem; line-height:1.5; }\n.prose { max-width:50rem; } .prose li { margin:6px 0; }\n.grid { width:100%; border-collapse:collapse; background:var(--card); border:1px solid var(--line); margin:12px 0; }\n.grid th, .grid td { text-align:left; padding:10px 14px; border-bottom:1px solid var(--line); font-size:.95rem; }\n.grid th { background:#eef2f8; font-size:.8rem; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }\n.ok { color:var(--ok); font-weight:600; }\ncode { background:#eef2f8; padding:1px 5px; border-radius:4px; font-size:.88em; }\n.card { max-width:420px; margin:24px auto; background:var(--card); border:1px solid var(--line); border-radius:8px; padding:28px; }\n.card label { display:block; margin:14px 0 4px; font-weight:600; font-size:.9rem; }\n.card input { width:100%; padding:10px 12px; border:1px solid var(--line); border-radius:6px; font-size:1rem; }\n.card .button { margin-top:18px; width:100%; }\n.err { color:#b42318; font-weight:600; }\n.fine { color:var(--muted); font-size:.85rem; }\n.foot { border-top:1px solid var(--line); background:#fff; padding:28px; display:flex; justify-content:space-between; gap:24px; flex-wrap:wrap; color:var(--muted); font-size:.9rem; }\n.foot-brand { display:flex; flex-direction:column; gap:2px; } .foot-brand strong { color:var(--ink); }\n.foot nav { display:flex; gap:16px; flex-wrap:wrap; align-items:flex-start; max-width:520px; } .foot nav a { color:var(--muted); text-decoration:none; } .foot nav a:hover { color:var(--ink); }\n@media (max-width:820px) { .metrics, .cards, .split { grid-template-columns:1fr; } .nav { flex-wrap:wrap; } }\n";
var DASH_CSS = "\n:root { --bg:#f6f4ef; --card:#ffffff; --soft:#faf8f4; --line:#e4dfd5; --line2:#d3cdc0; --ink:#18181b; --muted:#57534e; --dim:#6b655f; --accent:#0f5c52; --accent2:#115e59; --tint:#ecf4f2; --tint2:#cfe3df; --threat:#9f1239; --threatbg:#fbeef1; --ok:#047857; --okbg:#ecf6f1; --okline:#b7dccd; --bad:#b91c1c; --badbg:#fdf0ee; --badline:#efc1bb; --serif:Georgia,'Iowan Old Style','Palatino Linotype',Palatino,serif; --sans:system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; --mono:ui-monospace,'SFMono-Regular',Menlo,Consolas,monospace; }\n* { box-sizing:border-box; }\nhtml { background:var(--bg); color:var(--ink); scroll-behavior:smooth; }\nbody { margin:0; font-family:var(--sans); line-height:1.55; color:var(--ink); font-variant-numeric:tabular-nums; -webkit-font-smoothing:antialiased; }\n:focus-visible { outline:2px solid var(--accent); outline-offset:3px; }\na { color:var(--accent); }\ncode, .mono, input, textarea, button { font-family:var(--mono); }\ntable, td, th, .stat strong, .kpi strong, .feed-time, .bl-n, .bl-note, .quota-head, .countdown { font-variant-numeric:tabular-nums; }\n.wrap { max-width:1140px; margin:0 auto; padding:8px 24px 72px; }\nheader.top { position:sticky; top:0; z-index:20; background:rgba(246,244,239,.96); backdrop-filter:saturate(1.1) blur(6px); border-bottom:1px solid var(--line); }\n.top-in { max-width:1140px; margin:0 auto; padding:10px 24px; display:grid; grid-template-columns:auto 1fr auto; grid-template-areas:'brand nav lang'; align-items:center; column-gap:28px; }\n.brand { grid-area:brand; display:flex; flex-direction:column; text-decoration:none; color:var(--ink); line-height:1.15; min-width:0; }\n.wm { font-family:var(--serif); font-size:1.35rem; font-weight:700; letter-spacing:-.01em; }\n.wm-sub { display:flex; align-items:center; gap:10px; font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--dim); margin-top:2px; white-space:nowrap; }\n.live { display:inline-flex; align-items:center; gap:6px; color:var(--ok); font-weight:600; letter-spacing:.1em; font-size:10.5px; font-family:var(--mono); }\n.live i { width:7px; height:7px; border-radius:50%; background:var(--ok); display:inline-block; }\n@media (prefers-reduced-motion:no-preference) { .live i { animation:blink 1.8s ease-in-out infinite; } }\n@keyframes blink { 50% { opacity:.35; } }\n.sections { grid-area:nav; display:flex; gap:4px; justify-content:center; flex-wrap:nowrap; overflow-x:auto; scrollbar-width:none; }\n.sections::-webkit-scrollbar { display:none; }\n.sections a { color:var(--muted); text-decoration:none; font-size:14px; padding:6px 12px; border-radius:6px; white-space:nowrap; }\n.sections a:hover { color:var(--ink); background:var(--tint); }\n.lang-switch { grid-area:lang; justify-self:end; display:grid; grid-template-columns:44px 44px; width:90px; height:34px; border:1px solid var(--line2); border-radius:8px; overflow:hidden; background:var(--card); }\n.lang-switch a { display:flex; align-items:center; justify-content:center; width:44px; height:100%; text-decoration:none; color:var(--muted); font-family:var(--mono); font-size:13px; font-weight:600; letter-spacing:.08em; }\n.lang-switch a + a { border-left:1px solid var(--line2); }\n.lang-switch a[aria-pressed='true'] { background:var(--accent); color:#ffffff; }\n@media (max-width:860px) { .top-in { grid-template-columns:minmax(0,1fr) auto; grid-template-areas:'brand lang' 'nav nav'; row-gap:6px; padding:10px 16px; } .sections { justify-content:flex-start; margin:0 -4px; } .sections a { padding:6px 10px; font-size:13px; } .wrap { padding:8px 16px 64px; } }\nsection { margin:44px 0; scroll-margin-top:110px; }\nh1, h2, h3 { font-family:var(--serif); font-weight:700; letter-spacing:-.01em; color:var(--ink); }\nh1 { font-size:clamp(2rem,4.4vw,3rem); line-height:1.08; margin:6px 0 14px; }\nh2 { font-size:clamp(1.5rem,2.6vw,1.95rem); line-height:1.15; margin:0 0 8px; }\nh3 { font-size:1.12rem; margin:0 0 6px; }\n.eyebrow { font-family:var(--sans); color:var(--accent); letter-spacing:.14em; text-transform:uppercase; font-size:11.5px; font-weight:700; margin:0 0 6px; }\n.hero { margin-top:36px; }\n.summary { max-width:60rem; font-size:1.16rem; line-height:1.6; color:var(--ink); margin:0; font-family:var(--serif); }\n.rot { display:inline-block; margin:18px 0 0; padding:5px 12px; border:1px solid var(--tint2); border-radius:999px; background:var(--tint); color:var(--accent); font-family:var(--mono); font-size:12px; letter-spacing:.03em; }\n.share { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:18px; }\n.share .lbl { color:var(--dim); font-size:12px; letter-spacing:.08em; text-transform:uppercase; margin-right:4px; }\ninput[readonly], textarea, input[name='profile'] { background:var(--card); color:var(--ink); border:1px solid var(--line2); border-radius:8px; padding:10px 12px; font-size:13px; }\n#public-url { width:min(380px,56vw); background:var(--soft); }\nbutton { background:var(--accent); color:#ffffff; border:1px solid var(--accent); border-radius:8px; padding:10px 14px; cursor:pointer; font-size:13px; font-weight:600; font-family:var(--sans); }\nbutton:hover { background:#0b4a42; }\nbutton.ghost { background:var(--card); color:var(--ink); border:1px solid var(--line2); }\nbutton.ghost:hover { background:var(--soft); }\n.card, .stat, .kpi, .movement, .feed, .why-grid article, .trap, .why-step { background:var(--card); border:1px solid var(--line); border-radius:10px; }\n.card { padding:20px 22px; min-width:0; }\n.stats { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin:26px 0 0; }\n.stats.s3 { grid-template-columns:repeat(3,1fr); margin-top:14px; }\n.stat { padding:18px 20px; min-width:0; }\n.stat .k, .kpi .k { color:var(--dim); font-size:11.5px; font-weight:600; letter-spacing:.09em; text-transform:uppercase; line-height:1.35; margin:0 0 10px; }\n.stat strong, .kpi strong { display:block; font-family:var(--mono); font-weight:600; font-size:clamp(1.6rem,2.8vw,2.2rem); letter-spacing:-.02em; color:var(--ink); overflow-wrap:anywhere; line-height:1.1; }\n.stat .sub, .kpi .sub { color:var(--muted); font-size:12.5px; margin:8px 0 0; line-height:1.45; }\n.kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin:0 0 18px; }\n.kpi { padding:16px 18px; min-width:0; }\n.kpi strong { font-size:clamp(1.4rem,2.4vw,1.9rem); }\n.kpi.threat strong { color:var(--threat); }\n.fine { color:var(--dim); font-size:.92rem; margin:4px 0 0; }\n.head-row { display:flex; justify-content:space-between; align-items:flex-end; gap:16px; flex-wrap:wrap; margin-bottom:14px; }\n.seg { display:inline-grid; grid-template-columns:repeat(2,auto); border:1px solid var(--line2); border-radius:8px; overflow:hidden; background:var(--card); }\n.seg button { background:var(--card); color:var(--muted); border:0; border-radius:0; padding:8px 16px; font-size:13px; }\n.seg button + button { border-left:1px solid var(--line2); }\n.seg button[aria-pressed='true'] { background:var(--accent); color:#ffffff; }\n.chart { width:100%; }\n.chart-svg { width:100%; height:auto; display:block; }\n.chart-svg .grid-line { stroke:var(--line); stroke-width:1; }\n.chart-svg .grid-line.axis { stroke:var(--line2); }\n.chart-svg .tick { fill:var(--dim); font-size:11px; font-family:var(--mono); }\n.chart-svg .empty { fill:var(--dim); font-size:14px; font-family:var(--sans); }\n.chart-svg .hit { fill:transparent; }\n.chart-svg .bar:hover .hit { fill:rgba(15,92,82,.07); }\n.chart-svg .s-req { fill:var(--threat); }\n.chart-svg .s-dump { fill:var(--accent); }\n.legend { display:flex; gap:18px; flex-wrap:wrap; margin:10px 0 0; font-size:13px; color:var(--muted); }\n.legend i { display:inline-block; width:11px; height:11px; border-radius:2px; margin-right:7px; vertical-align:-1px; }\n.legend .a i { background:var(--threat); } .legend .b i { background:var(--accent); }\n.two { display:grid; grid-template-columns:1.25fr 1fr; gap:18px; align-items:start; }\n.three { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:18px; align-items:start; }\n@media (max-width:980px) { .two, .three { grid-template-columns:minmax(0,1fr); } .stats, .stats.s3, .kpis { grid-template-columns:1fr 1fr; } }\n@media (max-width:560px) { .stats, .stats.s3, .kpis { grid-template-columns:1fr; } }\n.tbl-wrap { overflow-x:auto; }\ntable.tbl { width:100%; border-collapse:collapse; font-size:13.5px; }\n.tbl th { text-align:left; color:var(--dim); font-size:11px; letter-spacing:.09em; text-transform:uppercase; font-weight:600; padding:8px 10px; border-bottom:1px solid var(--line2); white-space:nowrap; }\n.tbl td { padding:9px 10px; border-bottom:1px solid var(--line); vertical-align:middle; }\n.tbl tr:last-child td { border-bottom:0; }\n.tbl .n, .tbl th.n { text-align:right; font-family:var(--mono); white-space:nowrap; }\n.tbl .rk { width:2.2rem; color:var(--dim); font-family:var(--mono); }\n.tbl code.path { font-size:12.5px; color:var(--ink); overflow-wrap:anywhere; word-break:break-all; }\n.tag { display:inline-block; padding:1px 8px; border-radius:999px; font-family:var(--sans); font-size:11.5px; font-weight:600; border:1px solid var(--line2); color:var(--muted); background:var(--soft); white-space:nowrap; }\n.tag.phishing, .tag.config { color:var(--threat); background:var(--threatbg); border-color:#ecc3cd; }\n.tag.backup, .tag.api { color:var(--accent); background:var(--tint); border-color:var(--tint2); }\n.status-active { color:var(--ok); background:var(--okbg); border-color:var(--okline); }\n.share-bar { display:inline-block; vertical-align:middle; width:56px; height:6px; background:var(--tint); border-radius:3px; margin-right:8px; overflow:hidden; }\n.share-bar i { display:block; height:100%; background:var(--threat); }\n.blist { list-style:none; margin:12px 0 0; padding:0; }\n.blist li { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:2px 10px; padding:8px 0; border-top:1px solid var(--line); font-size:13.5px; }\n.blist li:first-child { border-top:0; }\n.bl-label { min-width:0; overflow-wrap:anywhere; }\n.bl-n { font-family:var(--mono); text-align:right; white-space:nowrap; }\n.bl-n small { color:var(--dim); font-size:11.5px; margin-left:6px; }\n.bl-track { grid-column:1 / -1; height:4px; background:var(--tint); border-radius:2px; overflow:hidden; }\n.bl-track i { display:block; height:100%; background:var(--accent); }\n.blist.threat .bl-track i { background:var(--threat); }\n.blist li.empty { display:block; color:var(--dim); }\n.feed { list-style:none; margin:12px 0 0; padding:4px 20px; }\n.feed li { display:grid; grid-template-columns:minmax(0,150px) minmax(0,1.4fr) minmax(0,1fr); gap:4px 16px; align-items:baseline; border-top:1px solid var(--line); padding:9px 0; font-family:var(--mono); font-size:12.5px; color:var(--muted); }\n.feed li:first-child { border-top:0; }\n.feed-time { color:var(--dim); white-space:nowrap; }\n.feed-what, .feed-who { min-width:0; overflow-wrap:anywhere; word-break:break-word; }\n.feed-what { color:var(--ink); }\n.feed-path { display:inline-block; max-width:100%; margin-left:8px; padding:1px 7px; background:var(--soft); border:1px solid var(--line); border-radius:6px; font-size:12px; color:var(--threat); overflow-wrap:anywhere; word-break:break-all; vertical-align:baseline; }\n.feed-op { display:inline-block; max-width:100%; margin-left:8px; padding:1px 7px; background:var(--tint); border:1px solid var(--tint2); border-radius:6px; color:var(--accent); font-size:12px; overflow-wrap:anywhere; }\n@media (max-width:720px) { .feed li { grid-template-columns:minmax(0,1fr); gap:2px; padding:10px 0; } .feed-path, .feed-op { margin-left:6px; } }\n.inspect { display:flex; flex-wrap:wrap; gap:10px; align-items:end; margin-top:14px; }\n.inspect label { display:flex; flex-direction:column; gap:6px; font-size:11.5px; letter-spacing:.08em; text-transform:uppercase; color:var(--dim); }\ninput[name='profile'] { width:220px; }\n#inspect-out { margin-top:10px; }\n#inspect-out:not(:empty) { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:16px 20px; }\n#inspect-out p { color:var(--muted); margin:0; }\ndl { display:grid; grid-template-columns:14rem 1fr; gap:8px 16px; margin:14px 0 0; }\ndt { color:var(--dim); font-size:13px; } dd { margin:0; overflow-wrap:anywhere; font-family:var(--mono); font-size:13px; }\n.why-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin:18px 0; }\n.why-grid article, .trap { padding:18px 20px; }\n.why-grid p, .trap dd { color:var(--muted); margin:0; }\n.why-steps { list-style:none; display:grid; grid-template-columns:repeat(4,1fr); gap:14px; padding:0; margin:18px 0 0; }\n.why-step { border-top:3px solid var(--accent); padding:14px 16px; }\n.why-step .why-num { display:block; font-family:var(--mono); color:var(--accent); font-size:12px; font-weight:700; }\n.why-step strong { display:block; margin:2px 0 4px; font-family:var(--serif); }\n.why-step p { color:var(--muted); margin:0; font-size:.94rem; }\n.trap-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:16px; margin:18px 0; }\n.trap .paths { display:inline-block; background:var(--soft); border:1px solid var(--line); border-radius:6px; padding:4px 8px; font-family:var(--mono); font-size:12px; color:var(--threat); overflow-wrap:anywhere; margin:0 0 10px; }\n.trap dl { margin:0; grid-template-columns:1fr; gap:2px; }\n.trap dt { font-family:var(--sans); font-size:11px; font-weight:700; letter-spacing:.09em; text-transform:uppercase; color:var(--dim); margin-top:10px; }\n.safe { background:var(--okbg); border:1px solid var(--okline); border-radius:10px; padding:18px 20px; margin-top:8px; }\n.safe strong { color:var(--ok); display:block; margin-bottom:6px; font-family:var(--serif); font-size:1.1rem; }\n.safe p { color:#14532d; margin:0; }\n@media (max-width:860px) { .why-grid, .trap-grid, .why-steps { grid-template-columns:1fr; } dl { grid-template-columns:1fr; } }\n.method-list { margin:14px 0 0; padding-left:20px; color:var(--muted); } .method-list li { margin:6px 0; }\n.movement { padding:26px 28px; }\n.movement ol { padding-left:22px; color:var(--muted); } .movement ol li { margin:8px 0; } .movement > p { color:var(--muted); }\n.prompt-bar { display:flex; justify-content:flex-end; gap:12px; align-items:center; margin:18px 0 10px; }\ntextarea.prompt { width:100%; min-height:320px; line-height:1.55; font-size:12.5px; background:var(--soft); color:var(--ink); border:1px solid var(--line); border-radius:10px; padding:16px 18px; resize:vertical; }\n.owner { margin-top:18px; padding-top:14px; border-top:1px solid var(--line); }\n.quota { margin:26px 0 4px; }\n.quota-head { display:flex; justify-content:space-between; gap:12px; align-items:baseline; font-family:var(--mono); font-size:12.5px; color:var(--muted); }\n#quota-pct { white-space:nowrap; flex:none; }\n.quota-track { margin-top:8px; height:6px; background:var(--tint2); border-radius:999px; overflow:hidden; }\n.quota-fill { height:100%; background:var(--accent); border-radius:999px; }\n.quota.is-looted .quota-fill { background:var(--bad); }\n.looted { margin:18px 0 8px; padding:22px 24px; background:var(--badbg); color:#7f1d1d; border:1px solid var(--badline); border-left:4px solid var(--bad); border-radius:10px; }\n.looted h2 { color:var(--bad); font-size:clamp(1.6rem,3.4vw,2.3rem); line-height:1.1; margin:0 0 12px; }\n.looted p { margin:8px 0; }\n.looted-kicker { font-family:var(--mono); letter-spacing:.16em; text-transform:uppercase; font-weight:700; font-size:12px; margin:0 0 8px; }\n.looted .countdown { font-family:var(--mono); font-size:1.05rem; }\n[hidden] { display:none !important; }\n@media (max-width:560px) { .tbl .rk, .tbl th.rk, .share-bar { display:none; } .tbl td, .tbl th { padding:8px 6px; } .tbl code.path { word-break:normal; overflow-wrap:anywhere; } .card { padding:16px; } .movement { padding:20px 16px; } .feed { padding:4px 14px; } #public-url { width:100%; } .share .lbl { width:100%; } }\nfooter.foot { border-top:1px solid var(--line); margin-top:56px; padding-top:18px; color:var(--dim); font-size:13px; display:flex; flex-wrap:wrap; gap:8px 20px; justify-content:space-between; }\n\n";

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

// ---- v6: classic blind-scanner backup / export aliases + open directory listings ----
var ALIAS_SQL_ROOT = /* @__PURE__ */ new Set(["/backup.sql", "/dump.sql", "/database.sql", "/db.sql", "/users.sql", "/data.sql", "/prod.sql", "/export.sql", "/clients.sql", "/customers.sql", "/kyc.sql"]);
var ALIAS_CSV_ROOT = /* @__PURE__ */ new Set(["/users.csv", "/clients.csv", "/customers.csv", "/export.csv", "/contacts.csv", "/backup.csv", "/data.csv", "/accounts.csv"]);
var ALIAS_JSONL_ROOT = /* @__PURE__ */ new Set(["/export.jsonl", "/users.jsonl", "/clients.jsonl", "/backup.jsonl", "/data.jsonl"]);
var ALIAS_JSON_ROOT = /* @__PURE__ */ new Set(["/users.json", "/clients.json", "/customers.json", "/export.json", "/dump.json", "/backup.json", "/data.json"]);
var ALIAS_API = /* @__PURE__ */ new Set(["/api/users", "/api/clients", "/api/customers", "/api/export", "/api/v1/customers", "/v1/users", "/v2/users"]);
var ALIAS_SQL_DIR = /^\/(?:backups?|dumps|exports|sql)\/[A-Za-z0-9._\/-]{1,120}\.sql$/i;
var ALIAS_CSV_DIR = /^\/(?:backups?|dumps|exports)\/[A-Za-z0-9._\/-]{1,120}\.csv$/i;
var ALIAS_JSONL_DIR = /^\/(?:backups?|dumps|exports)\/[A-Za-z0-9._\/-]{1,120}\.jsonl$/i;
var ALIAS_JSON_DIR = /^\/(?:backups?|dumps|exports)\/[A-Za-z0-9._\/-]{1,120}\.json$/i;
var LISTING_DIRS = /* @__PURE__ */ new Set(["/backups", "/backup", "/dumps", "/exports", "/sql"]);
function usersJsonl(users) {
  return users.map(function (u) { return JSON.stringify(u); }).join("\n") + "\n";
}
function aliasFileName(path) {
  const name = path.slice(path.lastIndexOf("/") + 1).replace(/[^A-Za-z0-9._-]/g, "");
  return name || "export";
}
function serveAliasLegacy(kind, path, url, week, now) {
  // slice seeded by (ISO week, pathname): distinct filenames -> distinct identity slices, stable within the week
  const win = idWindow(url, DUMP_ROWS, DUMP_ROWS, "alias:" + path.toLowerCase(), week);
  const users = loadUsers(win.ids, now);
  const hit = { dump: true, identities: users.length, seenIds: win.ids };
  if (kind === "sql") {
    return tracked(usersSql(users, week), 200, "application/sql; charset=utf-8", { ...hit, lure: "sql_dump" }, attachment(aliasFileName(path)));
  }
  if (kind === "csv") {
    return tracked(usersCsv(users), 200, "text/csv; charset=utf-8", { ...hit, lure: "csv_export" }, attachment(aliasFileName(path)));
  }
  if (kind === "jsonl") {
    return tracked(usersJsonl(users), 200, "application/x-ndjson; charset=utf-8", { ...hit, lure: "jsonl_export" }, attachment(aliasFileName(path)));
  }
  if (kind === "json") {
    return tracked(JSON.stringify(users), 200, "application/json; charset=utf-8", { ...hit, lure: "api_export" });
  }
  const body = JSON.stringify({ object: "list", page: win.page, limit: win.limit, total: MAX_ID, data: users });
  return tracked(body, 200, "application/json; charset=utf-8", { ...hit, lure: "api_export" });
}
function listingStamp(week, name, daysBack) {
  const m = /^(\d{4})-W(\d{2})$/.exec(week);
  let monday = Date.UTC(2026, 11, 7);
  if (m) {
    const jan4 = Date.UTC(Number(m[1]), 0, 4);
    const dow = new Date(jan4).getUTCDay() || 7;
    monday = jan4 - (dow - 1) * 864e5 + (Number(m[2]) - 1) * 7 * 864e5;
  }
  const raw = rngForId(3, "listing:" + week + ":" + name);
  const r = () => raw() / 4294967296;
  const t = new Date(monday - daysBack * 864e5 + (1 + Math.floor(r() * 4)) * 36e5 + Math.floor(r() * 50) * 6e4);
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][t.getUTCMonth()];
  return String(t.getUTCDate()).padStart(2, "0") + "-" + mon + "-" + t.getUTCFullYear() + " " + String(t.getUTCHours()).padStart(2, "0") + ":" + String(t.getUTCMinutes()).padStart(2, "0");
}
function listingSize(week, name) {
  const raw = rngForId(5, "size:" + week + ":" + name);
  const r = () => raw() / 4294967296;
  const base = /\.sql$/i.test(name) ? 18400 : /\.csv$/i.test(name) ? 9100 : 12200;
  return String(base + Math.floor(r() * 2600));
}
function listingEntries(week) {
  const sqlBase = dumpName("sql", week);
  return [
    [sqlBase, "sql", 0],
    [sqlBase.replace(".sql", "_part-001-of-003.sql"), "sql", 0],
    [sqlBase.replace(".sql", "_part-002-of-003.sql"), "sql", 0],
    [sqlBase.replace(".sql", "_part-003-of-003.sql"), "sql", 0],
    [dumpName("custody", week), "wcsv", 0],
    [dumpName("jsonl", week), "jsonl", 0],
    [dumpName("combo", week), "combo", 0],
    [dumpName("fullz", week), "fullz", 1],
    [dumpName("cards", week), "cards", 1],
    [dumpName("wallet", week), "wallet", 2],
    ["backup.sql", "sql", 21],
    ["database.sql", "sql", 35],
    ["users.csv", "csv", 48],
    ["clients.json", "json", 48],
    ["export.jsonl", "ujsonl", 62]
  ];
}
function listingBytes(kind, name, week) {
  const rows = bulkRowCount(kind, name.replace(/_part-\d{3}-of-\d{3}/, ""), week, 0);
  const raw = rngForId(5, "size:" + week + ":" + name);
  return Math.floor(rows * BK_AVG_BYTES[kind] * (0.97 + raw() / 4294967296 * 0.06));
}
function backupsIndex(week, dir) {
  const d = (dir || "/backups") + "/";
  const sqlOnly = d === "/sql/";
  const files = listingEntries(week).filter(function (f) { return !sqlOnly || /\.sql$/.test(f[0]); });
  const rows = ['<a href="../">../</a>'];
  for (const f of files) {
    const name = f[0];
    const size = String(listingBytes(f[1], name, week));
    rows.push('<a href="' + d + name + '">' + name + "</a>" + " ".repeat(Math.max(1, 52 - name.length)) + listingStamp(week, name, f[2]) + " ".repeat(Math.max(1, 20 - size.length)) + size);
  }
  return '<!DOCTYPE html>\n<html>\n<head><title>Index of ' + d + '</title></head>\n<body>\n<h1>Index of ' + d + '</h1><hr><pre>' + rows.join("\n") + '\n</pre><hr></body>\n</html>\n';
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
function obsHref(lang, preview) {
  return "?lang=" + lang + (preview ? "&preview_looted=1" : "");
}
function obsBarList(id, rows, empty, cls) {
  if (!rows || rows.length === 0) return '<ul class="blist" id="' + id + '"><li class="empty">' + esc(empty) + "</li></ul>";
  const max = Math.max(...rows.map((r) => r.count), 1);
  const items = rows.map((r) => {
    const w = r.count > 0 ? Math.max(2, Math.round(r.count / max * 100)) : 0;
    const note = r.note ? "<small>" + esc(r.note) + "</small>" : "";
    return '<li><span class="bl-label">' + esc(r.label) + '</span><span class="bl-n">' + esc(r.countLabel) + note + '</span><div class="bl-track"><i style="width:' + w + '%"></i></div></li>';
  }).join("");
  return '<ul class="blist' + (cls ? " " + cls : "") + '" id="' + id + '">' + items + "</ul>";
}
function obsPathRows(rows, t) {
  if (!rows || rows.length === 0) return '<tr><td colspan="5" class="fine">' + esc(t.pathsEmpty) + "</td></tr>";
  return rows.map((r, i) => '<tr><td class="rk">' + (i + 1) + '</td><td><code class="path">' + esc(r.path) + '</code></td><td><span class="tag ' + esc(r.category) + '">' + esc(r.categoryLabel) + '</span></td><td class="n">' + esc(r.countLabel) + '</td><td class="n"><span class="share-bar"><i style="width:' + Math.min(100, Math.round(r.share)) + '%"></i></span>' + esc(r.shareLabel) + "</td></tr>").join("");
}
function obsLedgerRows(rows, t) {
  return rows.map((r) => '<tr><td><code>' + esc(r.week) + '</code></td><td class="n">' + esc(r.requestsLabel) + '</td><td class="n">' + esc(r.dumpsLabel) + '</td><td class="n">' + esc(r.identitiesLabel) + '</td><td><span class="tag' + (r.active ? " status-active" : "") + '">' + esc(r.statusLabel) + "</span></td></tr>").join("");
}
function obsPerf(s, t) {
  const p = s.performance;
  const conv = s.dumps > 0 ? fill(t.kpiConvSub, { dumps: s.dumpsLabel, requests: s.requestsLabel }) : fill(t.kpiConvZero, { requests: s.requestsLabel });
  const peak = p.peakHour24h && p.peakHour24h.hour ? fill(t.kpiRateSub, { peak: p.peakHour24h.label + " (" + formatNum(p.peakHour24h.requests, s.lang) + ")" }) : t.kpiRateNoPeak;
  return { conv, peak, rot: fill(t.kpiRotSub, { next: p.nextWeek, when: p.nextRolloverLabel }) };
}
function obsChartUi(t, lang) {
  return { aria: t.chartAria, req: t.tipReq, dumps: t.tipDumps, ids: t.tipIds, empty: t.chartEmpty, sep: lang === "en" ? "," : "\u202F" };
}
function dashboardPage(opts) {
  const s = opts.stats;
  const lang = opts.lang;
  const t = { ...COPY[lang], ...OBS[lang] };
  s.lang = lang;
  const preview = opts.looted === true && !s.quota.reached;
  const frHidden = lang === "fr" ? "" : " hidden";
  const enHidden = lang === "en" ? "" : " hidden";
  const href = (l) => obsHref(l, preview);
  const activity = s.activity.length ? s.activity.map((row) => feedItem(row, t)).join("") : "<li>" + esc(t.feedEmpty) + "</li>";
  const owner = opts.simulate ? '<form id="simulate" class="owner" method="post" action="/api/dashboard/simulate"><button type="submit">' + esc(t.simButton) + '</button><p class="fine">' + esc(t.simNote) + "</p></form>" : "";
  const uiJson = JSON.stringify(t).replace(/</g, "\\u003c");
  const perf = obsPerf(s, t);
  const cui = obsChartUi(t, lang);
  const profileRows = s.bot_profiles.map((p) => ({ label: p.label, count: p.count, countLabel: p.countLabel, note: p.shareLabel }));
  const nav = [["overview", t.navOverview], ["traffic", t.navTraffic], ["actors", t.navActors], ["log", t.navLog], ["methodology", t.navMethod]].map((x) => '<a href="#' + x[0] + '">' + esc(x[1]) + "</a>").join("");
  const methodPoints = t.methPoints.map((p) => "<li>" + esc(p) + "</li>").join("");
  const canonical = opts.canonicalUrl;
  return '<!DOCTYPE html>\n<html lang="' + lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    "<title>" + esc(t.title) + "</title>\n" +
    '<meta name="description" content="' + esc(t.description) + '">\n' +
    '<meta name="theme-color" content="#f6f4ef">\n<meta name="robots" content="index,follow">\n' +
    '<link rel="canonical" href="' + esc(canonical) + '">\n' +
    '<meta property="og:title" content="' + esc(t.ogTitle) + '">\n<meta property="og:description" content="' + esc(t.ogDescription) + '">\n<meta property="og:type" content="website">\n<meta property="og:url" content="' + esc(canonical) + '">\n<meta property="og:locale" content="' + (lang === "en" ? "en_GB" : "fr_FR") + '">\n<meta name="twitter:card" content="summary">\n' +
    '<link rel="icon" href="data:image/svg+xml,' + DASH_ICON + '">\n' +
    "<style>" + DASH_CSS + "</style>\n" +
    '<script>\n(function () {\n  try {\n    var params = new URLSearchParams(location.search);\n    var fromUrl = params.get("lang");\n    if (fromUrl === "en" || fromUrl === "fr") {\n      localStorage.setItem("phantomleak-lang", fromUrl);\n      return;\n    }\n    var saved = localStorage.getItem("phantomleak-lang");\n    if (saved === "en" || saved === "fr") {\n      params.set("lang", saved);\n      location.replace(location.pathname + "?" + params.toString() + location.hash);\n    }\n  } catch (e) {}\n})();\n<\/script>\n</head>\n' +
    '<body data-live="' + (opts.live ? "1" : "0") + '" data-preview-looted="' + (preview ? "1" : "0") + '">\n' +
    '<header class="top" id="top"><div class="top-in">\n' +
    '  <a class="brand" href="#overview"><span class="wm">PhantomLeak</span><span class="wm-sub">' + esc(t.brandSub) + '<span class="live"><i></i>' + esc(t.liveBadge) + "</span></span></a>\n" +
    '  <nav class="sections" aria-label="' + esc(t.navAria) + '">' + nav + "</nav>\n" +
    '  <nav class="lang-switch" aria-label="' + esc(t.langLabel) + '"><a data-set-lang="fr" href="' + esc(href("fr")) + '" aria-pressed="' + (lang === "fr" ? "true" : "false") + '" hreflang="fr">FR</a><a data-set-lang="en" href="' + esc(href("en")) + '" aria-pressed="' + (lang === "en" ? "true" : "false") + '" hreflang="en">EN</a></nav>\n' +
    '</div></header>\n<main class="wrap">\n' +
    '<section id="overview" class="hero">\n  <p class="eyebrow">' + esc(t.heroEyebrow) + "</p>\n  <h1>" + esc(t.heroTitle) + '</h1>\n  <p class="summary">' + esc(t.heroSummary) + '</p>\n  <p class="rot" id="rotation-badge">' + esc(fill(t.rotationBadge, { week: s.rotationWeek })) + "</p>\n" +
    '  <div class="share"><span class="lbl">' + esc(t.shareTitle) + '</span><input id="public-url" readonly value="' + esc(opts.publicUrl) + '" aria-label="' + esc(t.urlLabel) + '"><button id="share" type="button">' + esc(t.share) + "</button></div>\n" +
    "  " + quotaMarkup(s, opts.looted === true, t) + "\n" +
    '  <noscript><p class="fine">' + esc(t.noscript) + "</p></noscript>\n" +
    '  <div class="stats">\n' +
    '    <article class="stat"><p class="k">' + esc(t.kpiAttacks) + '</p><strong id="stat-requests">' + esc(s.requestsLabel) + "</strong></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiDumps) + '</p><strong id="stat-dumps">' + esc(s.dumpsLabel) + '</strong><p class="sub">' + esc(t.kpiDumpsSub) + "</p></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiIdentities) + '</p><strong id="stat-identities">' + esc(s.identitiesLabel) + '</strong><p class="sub">' + esc(t.kpiOf) + ' <span id="stat-reservoir">' + esc(s.reservoirLabel) + "</span> \u00B7 " + esc(t.kpiAbout) + ' <span id="stat-unique">' + esc(s.uniqueLabel) + "</span> " + esc(t.kpiDistinct) + "</p></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiVolume) + '</p><strong id="stat-bytes">' + esc(s.bytesLabel) + "</strong></article>\n" +
    "  </div>\n" +
    '  <div class="stats s3">\n' +
    '    <article class="stat"><p class="k">' + esc(t.kpiWaste) + '</p><strong id="stat-wasted">' + esc(s.wastedLabel) + '</strong><p class="sub">' + esc(t.kpiWasteSub) + "</p></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiPremium) + '</p><strong id="stat-premium">' + esc(s.premiumLabel) + '</strong><p class="sub">' + esc(t.kpiPremiumSub) + "</p></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiBatches) + '</p><strong id="stat-batches">' + esc(s.batchesLabel) + '</strong><p class="sub">' + esc(t.kpiBatchesSub) + "</p></article>\n" +
    "  </div>\n</section>\n" +
    '<section id="traffic">\n' +
    '  <div class="head-row"><div><p class="eyebrow">' + esc(t.chartEyebrow) + "</p><h2>" + esc(t.chartTitle) + '</h2></div><div class="seg" role="group" aria-label="' + esc(t.rangeLabel) + '"><button type="button" data-range="hourly" aria-pressed="true">' + esc(t.range24) + '</button><button type="button" data-range="daily" aria-pressed="false">' + esc(t.range14) + "</button></div></div>\n" +
    '  <div class="card"><div class="chart" id="chart-hourly" data-range="hourly">' + obsChartSvg(s.timeseries.hourly24h, cui) + '</div><div class="chart" id="chart-daily" data-range="daily" hidden>' + obsChartSvg(s.timeseries.daily14d, cui) + "</div>\n" +
    '    <div class="legend"><span class="a"><i></i>' + esc(t.legendReq) + '</span><span class="b"><i></i>' + esc(t.legendDumps) + '</span></div>\n    <p class="fine">' + esc(t.chartNote) + '</p><p class="fine" id="chart-trunc"' + (s.timeseries.hourlyTruncated ? "" : " hidden") + ">" + esc(t.chartTrunc) + "</p></div>\n" +
    '  <div class="two" style="margin-top:18px">\n' +
    '    <div class="card" id="paths-card"><p class="eyebrow">' + esc(t.pathsEyebrow) + "</p><h2>" + esc(t.pathsTitle) + '</h2><p class="fine" id="paths-note">' + esc(fill(t.pathsNote, { n: s.analytics_window.sampleSizeLabel })) + '</p><div class="tbl-wrap"><table class="tbl" id="paths"><thead><tr><th class="rk">' + esc(t.thRank) + "</th><th>" + esc(t.thPath) + "</th><th>" + esc(t.thCategory) + '</th><th class="n">' + esc(t.thHits) + '</th><th class="n">' + esc(t.thShare) + '</th></tr></thead><tbody id="paths-body">' + obsPathRows(s.top_paths, t) + "</tbody></table></div></div>\n" +
    '    <div class="card"><p class="eyebrow">' + esc(t.perfEyebrow) + "</p><h2>" + esc(t.ledgerTitle) + '</h2><p class="fine">' + esc(t.ledgerNote) + '</p><div class="tbl-wrap"><table class="tbl" id="ledger"><thead><tr><th>' + esc(t.thWeek) + '</th><th class="n">' + esc(t.thReq) + '</th><th class="n">' + esc(t.thDumps) + '</th><th class="n">' + esc(t.thIds) + "</th><th>" + esc(t.thStatus) + '</th></tr></thead><tbody id="ledger-body">' + obsLedgerRows(s.weekly_ledger, t) + "</tbody></table></div></div>\n" +
    "  </div>\n" +
    '  <div style="margin-top:28px"><p class="eyebrow">' + esc(t.perfEyebrow) + "</p><h2>" + esc(t.perfTitle) + "</h2></div>\n" +
    '  <div class="kpis">\n' +
    '    <article class="kpi threat"><p class="k">' + esc(t.kpiConv) + '</p><strong id="perf-conv">' + esc(s.performance.conversionLabel) + '</strong><p class="sub" id="perf-conv-sub">' + esc(perf.conv) + "</p></article>\n" +
    '    <article class="kpi"><p class="k">' + esc(t.kpiRate) + '</p><strong id="perf-rate">' + esc(s.performance.avgLabel) + '</strong><p class="sub" id="perf-rate-sub">' + esc(perf.peak) + "</p></article>\n" +
    '    <article class="kpi"><p class="k">' + esc(t.kpiVol) + '</p><strong id="perf-vol">' + esc(s.bytesLabel) + '</strong><p class="sub">' + esc(t.kpiVolSub) + "</p></article>\n" +
    '    <article class="kpi"><p class="k">' + esc(t.kpiRot) + '</p><strong id="perf-rot">' + esc(s.performance.rotationWeek) + '</strong><p class="sub" id="perf-rot-sub">' + esc(perf.rot) + "</p></article>\n" +
    "  </div>\n</section>\n" +
    '<section id="actors">\n  <p class="eyebrow">' + esc(t.profilesEyebrow) + "</p>\n  <h2>" + esc(t.profilesTitle) + '</h2>\n  <p class="fine">' + esc(t.profilesNote) + '</p>\n  <div class="three" style="margin-top:14px">\n' +
    '    <div class="card"><h3>' + esc(t.profilesTitle) + "</h3>" + obsBarList("profiles", profileRows, t.empty, "threat") + "</div>\n" +
    '    <div class="card"><h3>' + esc(t.countriesTitle) + "</h3>" + obsBarList("countries", s.countries, t.empty, "") + "</div>\n" +
    '    <div class="card"><h3>' + esc(t.operatorsTitle) + "</h3>" + obsBarList("operators", s.top_operators, t.empty, "") + "</div>\n" +
    "  </div>\n" +
    '  <div class="two" style="margin-top:18px;grid-template-columns:1fr 1fr">\n' +
    '    <div class="card"><h3>' + esc(t.luresTitle) + "</h3>" + obsBarList("lures", s.lures, t.empty, "") + "</div>\n" +
    '    <div class="card"><h3>' + esc(t.uaTitle) + "</h3>" + obsBarList("uas", s.userAgents, t.empty, "") + "</div>\n" +
    '  </div>\n  <p class="fine" id="window-note">' + esc(fill(t.windowNote, { n: s.analytics_window.sampleSizeLabel, limit: formatNum(s.analytics_window.limit, lang) })) + "</p>\n</section>\n" +
    '<section id="log">\n  <p class="eyebrow">' + esc(t.logEyebrow) + "</p>\n  <h2>" + esc(t.logTitle) + '</h2>\n  <p class="fine" id="feed-note">' + esc(t.feedNote) + '</p>\n  <ol class="feed" id="activity">' + activity + "</ol>\n</section>\n" +
    '<div id="methodology">\n' +
    '<section id="inspecteur">\n  <p class="eyebrow">' + esc(t.inspectEyebrow) + "</p>\n  <h2>" + esc(t.inspectTitleObs) + '</h2>\n  <p class="fine">' + esc(t.inspectHint) + '</p>\n  <form id="inspect-form" class="inspect" action="/api/dashboard/inspect" method="get">\n    <input type="hidden" name="lang" value="' + lang + '">\n    <label>' + esc(t.inspectField) + '\n      <input name="profile" inputmode="numeric" autocomplete="off" required placeholder="42">\n    </label>\n    <button type="submit">' + esc(t.inspectSubmit) + '</button>\n    <button type="button" id="example-id" class="ghost">' + esc(t.inspectExample) + '</button>\n  </form>\n  <div id="inspect-out"></div>\n</section>\n' +
    '<section id="methode">\n  <p class="eyebrow">' + esc(t.methEyebrow) + "</p>\n  <h2>" + esc(t.methTitle) + '</h2>\n  <p>' + esc(t.methIntro) + '</p>\n  <ul class="method-list">' + methodPoints + '</ul>\n  <p class="fine"><a href="/api/dashboard/stats?lang=' + lang + '" rel="nofollow">' + esc(t.apiLink) + " \u2192 /api/dashboard/stats</a></p>\n</section>\n" +
    narrativeSection(t) + "\n" +
    '<section class="movement" id="mouvement">\n  <p class="eyebrow">' + esc(t.moveEyebrow) + "</p>\n  <h2>" + esc(t.moveTitle) + "</h2>\n  <p>" + esc(t.moveIntro) + "</p>\n  <ol>\n    <li>" + esc(t.step1) + "</li>\n    <li>" + esc(t.step2) + "</li>\n    <li>" + esc(t.step3) + "</li>\n    <li>" + esc(t.step4) + "</li>\n    <li>" + esc(t.step5) + '</li>\n  </ol>\n  <div class="prompt-bar"><button id="copy-prompt" type="button">' + esc(t.copyPrompt) + '</button></div>\n' +
    '  <textarea class="prompt" data-lang="fr" readonly' + frHidden + ">" + esc(PROMPT_FR) + '</textarea>\n  <textarea class="prompt" data-lang="en" readonly' + enHidden + ">" + esc(PROMPT_EN) + "</textarea>\n  " + owner + "\n</section>\n" +
    "</div>\n" +
    '<footer class="foot"><span>' + esc(t.footPrivacy) + '</span><span><a href="/api/dashboard/stats?lang=' + lang + '" rel="nofollow">API JSON</a></span></footer>\n</main>\n' +
    "<script>" + dashScript(uiJson) + "<\/script>\n</body>\n</html>";
}
function dashScript(uiJson) {
  return "(function () {\nvar UI = " + uiJson + ";\n" + OBS_CHART_SRC + "\n" + OBS_CLIENT_SRC + "\n})();\n";
}
__name(dashboardPage, "dashboardPage");

// src/present.ts
var NUM_FMT = {};
function formatNum(n, lang = "fr") {
  const f = NUM_FMT[lang] || (NUM_FMT[lang] = new Intl.NumberFormat(localeOf(lang)));
  return f.format(Math.round(n));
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
var TIME_FMT = {};
function timeLabel(ts, lang) {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return ts.slice(0, 24);
  const f = TIME_FMT[lang] || (TIME_FMT[lang] = new Intl.DateTimeFormat(localeOf(lang), { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC", hourCycle: "h23" }));
  return f.format(date) + " UTC";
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
var PCT_FMT = {};
function percentLabel(percent, lang) {
  const f = PCT_FMT[lang] || (PCT_FMT[lang] = new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
  return f.format(percent) + " %";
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
var SQL_PRUNE_ACTIVITY = "DELETE FROM activity WHERE id <= (SELECT MAX(id) FROM activity) - 3000";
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
  await recordV7(db, hit, request);
  if (Math.random() < 1 / 40) await db.prepare(SQL_PRUNE_ACTIVITY).bind().run();
}
__name(recordHit, "recordHit");

var OBS = {"fr":{"brandSub":"Observatoire public","liveBadge":"EN LIGNE","navAria":"Sections de la page","navOverview":"Vue d’ensemble","navTraffic":"Trafic","navActors":"Acteurs","navLog":"Journal","navMethod":"Méthodologie","heroEyebrow":"Observatoire public · données en continu","heroTitle":"Observatoire PhantomLeak","heroSummary":"PhantomLeak est une expérience publique et permanente menée sur un leurre fintech 100 % synthétique, qui sert 600 millions d’identités fictives déterministes afin de mesurer la reconnaissance automatisée du web et de priver les marchés de données volées de toute valeur. Aucune donnée personnelle réelle n’est utilisée et aucune adresse IP n’est conservée : seuls des agrégats anonymes (pays, opérateur réseau public, famille de client, chemin demandé) sont publiés.","shareTitle":"Citer ou partager cette page","chartEyebrow":"Trafic","chartTitle":"Trafic dans le temps","chartNote":"Requêtes piégées et dumps servis. Heures et jours en UTC. Série quotidienne issue des compteurs cumulés exacts ; série horaire issue du journal récent.","range24":"24 h","range14":"14 jours","rangeLabel":"Période du graphique","legendReq":"Requêtes piégées","legendDumps":"Dumps / exports servis","tipReq":"requêtes","tipDumps":"dumps","tipIds":"identités","chartEmpty":"Aucune activité sur cette période","chartAria":"Histogramme des requêtes piégées et des dumps servis","chartTrunc":"Le journal récent est plein : la série horaire peut sous-estimer les heures les plus anciennes.","pathsEyebrow":"Chemins","pathsTitle":"Chemins les plus visés","pathsNote":"Chemins exacts demandés (sans paramètres d’URL) sur les {n} derniers événements journalisés.","thRank":"Rang","thPath":"Chemin","thCategory":"Catégorie","thHits":"Requêtes","thShare":"Part","pathsEmpty":"Aucun chemin enregistré pour l’instant.","profilesEyebrow":"Acteurs","profilesTitle":"Profils des bots et scanners","profilesNote":"Chaque requête est classée d’après le chemin, le type de piège touché et la famille de client.","countriesTitle":"Top pays","operatorsTitle":"Top opérateurs réseau (ASN)","luresTitle":"Pièges touchés","uaTitle":"Familles de clients","perfEyebrow":"Rendement","perfTitle":"Rendement du piège et rotation","kpiConv":"Taux de capture","kpiConvZero":"0 dump servi sur {requests} requêtes : seules des sondes de reconnaissance ont visité le site, aucun scanner n’a encore téléchargé de fausse base ni interrogé l’API de données.","kpiConvSub":"sonde → dump / API : {dumps} dumps sur {requests} requêtes","kpiRate":"Rythme d’activité","kpiRateSub":"requêtes par heure sur 24 h · pic : {peak}","kpiRateNoPeak":"requêtes par heure sur 24 h · aucun pic","kpiVol":"Volume servi","kpiVolSub":"faux contenus servis aux robots","kpiWaste":"Temps de robot perdu","kpiWasteSub":"durée cumulée pendant laquelle des robots ont attendu des fichiers servis au goutte-à-goutte","kpiPremium":"Téléchargements premium","kpiPremiumSub":"listes combo, fullz, cartes et portefeuilles, tous invalides par construction","kpiBatches":"Lots traçables","kpiBatchesSub":"un lot par téléchargement, retrouvable si une fausse donnée réapparaît ailleurs","kpiRot":"Rotation active","kpiRotSub":"prochaine : {next} le {when} · 80 % hebdo / 20 % mensuel","ledgerTitle":"Registre des rotations hebdomadaires","ledgerNote":"Une ligne par semaine ISO observée. Chaque lundi à 00:00 UTC, 80 % des identités changent.","thWeek":"Semaine","thReq":"Requêtes","thDumps":"Dumps","thIds":"Fausses identités","thStatus":"Statut","statusActive":"Active","statusArchived":"Archivée","windowNote":"Classements calculés sur les {n} derniers événements journalisés (fenêtre glissante, {limit} au maximum).","logEyebrow":"Journal","logTitle":"Journal en direct","inspectTitleObs":"Inspecteur de fausse identité","methEyebrow":"Méthodologie","methTitle":"Méthodologie et presse","methIntro":"Tout ce qui est affiché ici est calculé à partir d’agrégats anonymes. Les chiffres sont reproductibles via l’API publique ci-dessous ; pour toute citation, merci d’indiquer la date de consultation (UTC).","methPoints":["Aucune adresse IP n’est stockée ni affichée : seulement le pays, l’organisation de l’opérateur réseau public (ASN), la famille de User-Agent et le chemin demandé sans paramètres.","Un événement est une requête vers un piège. Le site vitrine, les pages légitimes et l’inspecteur ne sont pas comptés.","Les profils de bots sont des catégories heuristiques (chemin, type de piège, famille de client), pas une attribution : un même opérateur peut héberger des usages très différents.","Toutes les identités sont fictives, assemblées à la volée à partir de générateurs déterministes ; elles ne correspondent à aucune personne réelle. Les noms, villes, âges et e-mails sont cohérents entre eux, mais les domaines, numéros de téléphone et identifiants financiers sont réservés ou invalides.","Les formats premium (combo e-mail:mot de passe, fullz, cartes, sauvegardes de portefeuille) restent invalides par construction : les numéros de carte échouent à la vérification de Luhn, les IBAN à la somme de contrôle mod 97, les adresses Bitcoin à leur somme de contrôle et les phrases de 12 mots à leur somme de contrôle BIP-39. Aucun n’ouvre un compte ni un portefeuille.","Les gros fichiers sont servis lentement, avec des plafonds de durée. Le temps de robot perdu est la durée d’attente cumulée, enregistrée en un seul agrégat par requête.","Chaque téléchargement reçoit un lot unique (identifiant aléatoire de requête et semaine ISO, jamais l’adresse IP). Seuls l’identifiant du lot, l’horodatage, l’ASN, le chemin et le nombre de lignes sont conservés, pour retrouver l’origine d’une fausse donnée qui réapparaît ailleurs."],"apiLink":"Données JSON publiques","footPrivacy":"Aucune adresse IP stockée. Données 100 % synthétiques. Gratuit et sans publicité."},"en":{"brandSub":"Public Observatory","liveBadge":"LIVE","navAria":"Page sections","navOverview":"Overview","navTraffic":"Traffic","navActors":"Actors","navLog":"Live Log","navMethod":"Methodology","heroEyebrow":"Public observatory · continuous data","heroTitle":"PhantomLeak Observatory","heroSummary":"PhantomLeak is a permanent public experiment run on a 100% synthetic fintech decoy that serves 600 million deterministic fictitious identities, in order to measure automated web reconnaissance and strip stolen-data markets of any value. No real personal data is used and no IP address is retained: only anonymous aggregates (country, public network operator, client family, requested path) are published.","shareTitle":"Cite or share this page","chartEyebrow":"Traffic","chartTitle":"Activity Over Time","chartNote":"Trapped requests and dumps served. Hours and days are in UTC. The daily series comes from exact cumulative counters; the hourly series comes from the recent log.","range24":"24 h","range14":"14 days","rangeLabel":"Chart range","legendReq":"Trapped requests","legendDumps":"Dumps / exports served","tipReq":"requests","tipDumps":"dumps","tipIds":"identities","chartEmpty":"No activity in this period","chartAria":"Bar chart of trapped requests and dumps served","chartTrunc":"The recent log is full: the hourly series may under-count the oldest hours.","pathsEyebrow":"Paths","pathsTitle":"Most Probed Paths","pathsNote":"Exact requested paths (URL parameters removed) over the last {n} logged events.","thRank":"Rank","thPath":"Path","thCategory":"Category","thHits":"Requests","thShare":"Share","pathsEmpty":"No path recorded yet.","profilesEyebrow":"Actors","profilesTitle":"Bot & Scanner Profiles","profilesNote":"Each request is classified from its path, the trap it hit and the client family.","countriesTitle":"Top countries","operatorsTitle":"Top network operators (ASN)","luresTitle":"Traps hit","uaTitle":"Client families","perfEyebrow":"Performance","perfTitle":"Trap Metrics & Rotation Ledger","kpiConv":"Capture rate","kpiConvZero":"0 dumps served out of {requests} requests: only reconnaissance probes have visited so far; no scanner has yet downloaded a fake database or queried the data API.","kpiConvSub":"probe → dump / API: {dumps} dumps out of {requests} requests","kpiRate":"Activity rhythm","kpiRateSub":"requests per hour over 24 h · peak: {peak}","kpiRateNoPeak":"requests per hour over 24 h · no peak yet","kpiVol":"Volume served","kpiVolSub":"fake content served to bots","kpiWaste":"Bot time wasted","kpiWasteSub":"cumulative time bots spent waiting on files served drip by drip","kpiPremium":"Premium downloads","kpiPremiumSub":"combo, fullz, card and wallet lists, all invalid by construction","kpiBatches":"Traceable batches","kpiBatchesSub":"one batch per download, traceable if a fake record resurfaces elsewhere","kpiRot":"Active rotation","kpiRotSub":"next: {next} on {when} · 80% weekly / 20% monthly","ledgerTitle":"Weekly Rotation Ledger","ledgerNote":"One row per observed ISO week. Every Monday at 00:00 UTC, 80% of identities change.","thWeek":"Week","thReq":"Requests","thDumps":"Dumps","thIds":"Fake Identities","thStatus":"Status","statusActive":"Active","statusArchived":"Archived","windowNote":"Rankings are computed over the last {n} logged events (rolling window, {limit} at most).","logEyebrow":"Live Log","logTitle":"Live Activity Log","inspectTitleObs":"Fake Identity Inspector","methEyebrow":"Methodology","methTitle":"Methodology & Press","methIntro":"Everything shown here is computed from anonymous aggregates. Figures are reproducible through the public API below; when citing, please state the date of access (UTC).","methPoints":["No IP address is stored or displayed: only the country, the public network operator organisation (ASN), the User-Agent family and the requested path without parameters.","An event is a request to a trap. The decoy storefront, legitimate pages and the inspector are not counted.","Bot profiles are heuristic categories (path, trap type, client family), not attribution: one operator can host very different uses.","Every identity is fictitious, assembled on the fly from deterministic generators; none corresponds to a real person. Names, cities, ages and e-mails are coherent with each other, while domains, phone numbers and financial identifiers are reserved or invalid.","Premium formats (e-mail:password combo lists, fullz, card dumps, wallet backups) stay invalid by construction: card numbers fail the Luhn check, IBANs fail mod-97, Bitcoin addresses fail their checksum and 12-word phrases fail the BIP-39 checksum. None opens an account or a wallet.","Large files are served slowly, with duration caps. Bot time wasted is the cumulative waiting time, recorded as one aggregate per request.","Every download gets a unique batch (random request id and ISO week, never the IP address). Only the batch id, timestamp, ASN, path and row count are kept, so the origin of a fake record that resurfaces elsewhere can be found."],"apiLink":"Public JSON data","footPrivacy":"No IP address stored. 100% synthetic data. Free and ad-free."}};
var OBS_CHART_SRC = "function obsChartSvg(points, ui) {\n  var W = 760, H = 270, L = 48, R = 14, T = 16, B = 36;\n  var n = points.length;\n  function e(s) { return String(s).replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\").replace(/>/g, \"&gt;\").replace(/\"/g, \"&quot;\"); }\n  function fmt(v) { return String(Math.round(v)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ui.sep || \",\"); }\n  var max = 0, total = 0, i;\n  for (i = 0; i < n; i++) { if (points[i].requests > max) max = points[i].requests; total += points[i].requests + points[i].dumps; }\n  var step = 1;\n  while (max / step > 4) step = step * (step % 3 === 1 ? 2.5 : step % 5 === 0 ? 2 : 2);\n  var raw = max <= 4 ? 1 : Math.pow(10, Math.floor(Math.log(max / 4) / Math.LN10));\n  var m = max / 4 / raw;\n  step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * raw;\n  var top = Math.max(step * 4, 4);\n  if (max <= 4) { step = 1; top = 4; }\n  var pw = W - L - R, ph = H - T - B, slot = pw / Math.max(n, 1);\n  var out = ['<svg class=\"chart-svg\" viewBox=\"0 0 ' + W + ' ' + H + '\" role=\"img\" aria-label=\"' + e(ui.aria) + '\" preserveAspectRatio=\"xMidYMid meet\" xmlns=\"http://www.w3.org/2000/svg\">'];\n  var t;\n  for (t = 0; t <= 4; t++) {\n    var y = T + ph - (ph * t) / 4;\n    out.push('<line x1=\"' + L + '\" y1=\"' + y.toFixed(1) + '\" x2=\"' + (W - R) + '\" y2=\"' + y.toFixed(1) + '\" class=\"grid-line' + (t === 0 ? ' axis' : '') + '\"/>');\n    out.push('<text x=\"' + (L - 8) + '\" y=\"' + (y + 4).toFixed(1) + '\" text-anchor=\"end\" class=\"tick\">' + fmt((top * t) / 4) + '</text>');\n  }\n  var labelEvery = Math.max(1, Math.ceil(n / 8));\n  for (i = 0; i < n; i++) {\n    var p = points[i];\n    var x0 = L + slot * i;\n    var bw = Math.max(2, slot * 0.66);\n    var bx = x0 + (slot - bw) / 2;\n    var hReq = (p.requests / top) * ph;\n    var hDump = (p.dumps / top) * ph;\n    var tip = p.label + \" \\u00B7 \" + ui.req + \" : \" + fmt(p.requests) + \" \\u00B7 \" + ui.dumps + \" : \" + fmt(p.dumps) + \" \\u00B7 \" + ui.ids + \" : \" + fmt(p.identities);\n    out.push('<g class=\"bar\"><title>' + e(tip) + '</title><rect x=\"' + x0.toFixed(1) + '\" y=\"' + T + '\" width=\"' + slot.toFixed(1) + '\" height=\"' + ph + '\" class=\"hit\"/>');\n    if (p.requests > 0) out.push('<rect x=\"' + bx.toFixed(1) + '\" y=\"' + (T + ph - Math.max(hReq, 1.5)).toFixed(1) + '\" width=\"' + bw.toFixed(1) + '\" height=\"' + Math.max(hReq, 1.5).toFixed(1) + '\" class=\"s-req\"/>');\n    if (p.dumps > 0) out.push('<rect x=\"' + (bx + bw * 0.22).toFixed(1) + '\" y=\"' + (T + ph - Math.max(hDump, 1.5)).toFixed(1) + '\" width=\"' + (bw * 0.56).toFixed(1) + '\" height=\"' + Math.max(hDump, 1.5).toFixed(1) + '\" class=\"s-dump\"/>');\n    out.push('</g>');\n    if (i % labelEvery === 0 || i === n - 1 && labelEvery === 1) out.push('<text x=\"' + (x0 + slot / 2).toFixed(1) + '\" y=\"' + (H - 12) + '\" text-anchor=\"middle\" class=\"tick\">' + e(p.tick) + '</text>');\n  }\n  if (total === 0) out.push('<text x=\"' + (L + pw / 2) + '\" y=\"' + (T + ph / 2) + '\" text-anchor=\"middle\" class=\"empty\">' + e(ui.empty) + '</text>');\n  out.push('</svg>');\n  return out.join(\"\");\n}\n";
var OBS_CLIENT_SRC = "function $(id) { return document.getElementById(id); }\nvar LANG = document.documentElement.lang === \"en\" ? \"en\" : \"fr\";\nfunction fillT(tpl, vars) { return String(tpl).replace(/\\{(\\w+)\\}/g, function (m, k) { return vars[k] == null ? m : vars[k]; }); }\nfunction flash(btn, text) { var old = btn.textContent; btn.textContent = text; setTimeout(function () { btn.textContent = old; }, 1600); }\nvar share = $(\"share\"), urlBox = $(\"public-url\");\nif (share && urlBox) {\n  share.addEventListener(\"click\", function () {\n    var value = urlBox.value;\n    if (navigator.clipboard && navigator.clipboard.writeText) {\n      navigator.clipboard.writeText(value).then(function () { flash(share, UI.copied); }).catch(function () { urlBox.focus(); urlBox.select(); flash(share, UI.selected); });\n    } else { urlBox.focus(); urlBox.select(); flash(share, UI.selected); }\n  });\n}\ndocument.querySelectorAll(\"[data-set-lang]\").forEach(function (a) {\n  a.addEventListener(\"click\", function () { try { localStorage.setItem(\"phantomleak-lang\", a.getAttribute(\"data-set-lang\")); } catch (e) {} });\n});\nvar copy = $(\"copy-prompt\");\nif (copy) {\n  copy.addEventListener(\"click\", function () {\n    var area = document.querySelector(\"textarea.prompt:not([hidden])\");\n    if (!area) return;\n    if (navigator.clipboard && navigator.clipboard.writeText) {\n      navigator.clipboard.writeText(area.value).then(function () { flash(copy, UI.promptCopied); }).catch(function () { area.focus(); area.select(); flash(copy, UI.selected); });\n    } else { area.focus(); area.select(); flash(copy, UI.selected); }\n  });\n}\nfunction rowText(parent, text) { var p = document.createElement(\"p\"); p.textContent = text; parent.appendChild(p); return p; }\nfunction renderIdentity(out, data) {\n  out.replaceChildren();\n  if (!data || data.error) { rowText(out, data && data.error ? data.error : \"Lecture impossible.\"); return; }\n  var idn = data.identity;\n  rowText(out, UI.inspectNote.replace(\"{id}\", String(idn.id)));\n  var dl = document.createElement(\"dl\");\n  var rows = [\n    [UI.fieldName, idn.full_name], [UI.fieldUser, idn.username], [UI.fieldEmail, idn.email],\n    [UI.fieldPhone, idn.phone], [UI.fieldPlace, (idn.city ? idn.city + \" \\u00B7 \" : \"\") + idn.country], [UI.fieldKyc, idn.kyc_tier],\n    [UI.fieldBalance, idn.balance_usd], [UI.fieldBtcBech, idn.btc_bech32], [UI.fieldBtcLegacy, idn.btc_legacy],\n    [UI.fieldEth, idn.eth_address], [UI.fieldIban, idn.iban], [UI.fieldCard, idn.card_last4],\n    [UI.fieldHash, idn.password_hash], [UI.fieldCreated, idn.created_at]\n  ];\n  rows.forEach(function (pair) {\n    var dt = document.createElement(\"dt\"); dt.textContent = pair[0];\n    var dd = document.createElement(\"dd\"); dd.textContent = pair[1] == null ? \"\\u2014\" : String(pair[1]);\n    dl.appendChild(dt); dl.appendChild(dd);\n  });\n  out.appendChild(dl);\n}\nvar form = $(\"inspect-form\");\nvar profileInput = form ? form.querySelector(\"input[name=profile]\") : null;\nvar inspectTicket = 0;\nfunction lookupProfile(raw) {\n  var out = $(\"inspect-out\");\n  if (!out) return;\n  var ticket = ++inspectTicket;\n  out.replaceChildren();\n  if (!/^[1-9]\\d{0,8}$/.test(raw) || Number(raw) > 600000000) { rowText(out, UI.inspectError); return; }\n  rowText(out, UI.inspectSearching);\n  fetch(\"/api/dashboard/inspect/\" + encodeURIComponent(raw) + \"?lang=\" + LANG, { cache: \"no-store\", headers: { \"cache-control\": \"no-store\", pragma: \"no-cache\" } })\n    .then(function (res) { return res.json(); })\n    .then(function (data) { if (ticket === inspectTicket) renderIdentity(out, data); })\n    .catch(function () { if (ticket !== inspectTicket) return; out.replaceChildren(); rowText(out, UI.inspectFail); });\n}\nif (form && profileInput) {\n  form.addEventListener(\"submit\", function (event) { event.preventDefault(); lookupProfile(String(profileInput.value || \"\").trim()); });\n}\nvar example = $(\"example-id\");\nif (example && profileInput && form) {\n  example.addEventListener(\"click\", function () { profileInput.value = \"42\"; form.requestSubmit(); });\n}\nfunction setText(id, text) { var el = $(id); if (el && text != null) el.textContent = text; }\nfunction renderBarList(ul, rows) {\n  if (!ul) return;\n  ul.replaceChildren();\n  var list = rows || [];\n  if (!list.length) { var e0 = document.createElement(\"li\"); e0.className = \"empty\"; e0.textContent = UI.empty; ul.appendChild(e0); return; }\n  var max = 1;\n  list.forEach(function (r) { if (r.count > max) max = r.count; });\n  list.forEach(function (r) {\n    var li = document.createElement(\"li\");\n    var a = document.createElement(\"span\"); a.className = \"bl-label\"; a.textContent = r.label;\n    var b = document.createElement(\"span\"); b.className = \"bl-n\"; b.textContent = r.countLabel;\n    if (r.note) { var sm = document.createElement(\"small\"); sm.textContent = r.note; b.appendChild(sm); }\n    var tr = document.createElement(\"div\"); tr.className = \"bl-track\";\n    var i = document.createElement(\"i\"); i.style.width = (r.count > 0 ? Math.max(2, Math.round(r.count / max * 100)) : 0) + \"%\";\n    tr.appendChild(i);\n    li.appendChild(a); li.appendChild(b); li.appendChild(tr);\n    ul.appendChild(li);\n  });\n}\nfunction cell(tr, text, cls) { var td = document.createElement(\"td\"); if (cls) td.className = cls; td.textContent = text; tr.appendChild(td); return td; }\nfunction renderPaths(rows) {\n  var body = $(\"paths-body\");\n  if (!body) return;\n  body.replaceChildren();\n  var list = rows || [];\n  if (!list.length) { var tr0 = document.createElement(\"tr\"); var td0 = cell(tr0, UI.pathsEmpty, \"fine\"); td0.colSpan = 5; body.appendChild(tr0); return; }\n  list.forEach(function (r, idx) {\n    var tr = document.createElement(\"tr\");\n    cell(tr, String(idx + 1), \"rk\");\n    var tdp = document.createElement(\"td\"); var code = document.createElement(\"code\"); code.className = \"path\"; code.textContent = r.path; tdp.appendChild(code); tr.appendChild(tdp);\n    var tdc = document.createElement(\"td\"); var tag = document.createElement(\"span\"); tag.className = \"tag \" + String(r.category).replace(/[^a-z]/g, \"\"); tag.textContent = r.categoryLabel; tdc.appendChild(tag); tr.appendChild(tdc);\n    cell(tr, r.countLabel, \"n\");\n    var tds = document.createElement(\"td\"); tds.className = \"n\";\n    var bar = document.createElement(\"span\"); bar.className = \"share-bar\"; var bi = document.createElement(\"i\"); bi.style.width = Math.min(100, Math.round(r.share)) + \"%\"; bar.appendChild(bi);\n    tds.appendChild(bar); tds.appendChild(document.createTextNode(r.shareLabel)); tr.appendChild(tds);\n    body.appendChild(tr);\n  });\n}\nfunction renderLedger(rows) {\n  var body = $(\"ledger-body\");\n  if (!body) return;\n  body.replaceChildren();\n  (rows || []).forEach(function (r) {\n    var tr = document.createElement(\"tr\");\n    var tdw = document.createElement(\"td\"); var code = document.createElement(\"code\"); code.textContent = r.week; tdw.appendChild(code); tr.appendChild(tdw);\n    cell(tr, r.requestsLabel, \"n\"); cell(tr, r.dumpsLabel, \"n\"); cell(tr, r.identitiesLabel, \"n\");\n    var tds = document.createElement(\"td\"); var tag = document.createElement(\"span\"); tag.className = \"tag\" + (r.active ? \" status-active\" : \"\"); tag.textContent = r.statusLabel; tds.appendChild(tag); tr.appendChild(tds);\n    body.appendChild(tr);\n  });\n}\nfunction renderFeed(ol, rows) {\n  if (!ol) return;\n  ol.replaceChildren();\n  var list = rows || [];\n  if (!list.length) { var li0 = document.createElement(\"li\"); li0.textContent = UI.feedEmpty; ol.appendChild(li0); return; }\n  list.forEach(function (r) {\n    var li = document.createElement(\"li\");\n    var time = document.createElement(\"span\"); time.className = \"feed-time\"; time.textContent = r.timeLabel;\n    var what = document.createElement(\"span\"); what.className = \"feed-what\"; what.textContent = r.lureLabel;\n    if (r.path) { var code = document.createElement(\"code\"); code.className = \"feed-path\"; code.textContent = r.path; what.appendChild(code); }\n    if (r.identities) what.appendChild(document.createTextNode(\" \\u00B7 \" + r.identitiesLabel + \" \" + UI.profilesWord));\n    var who = document.createElement(\"span\"); who.className = \"feed-who\"; who.textContent = r.countryLabel + \" \\u00B7 \" + r.ua;\n    if (r.asn_org) { var op = document.createElement(\"span\"); op.className = \"feed-op\"; op.textContent = r.asn_org; who.appendChild(op); }\n    li.appendChild(time); li.appendChild(what); li.appendChild(who);\n    ol.appendChild(li);\n  });\n}\nvar chartUi = { aria: UI.chartAria, req: UI.tipReq, dumps: UI.tipDumps, ids: UI.tipIds, empty: UI.chartEmpty, sep: LANG === \"en\" ? \",\" : \"\\u202F\" };\nfunction renderCharts(ts) {\n  if (!ts) return;\n  var h = $(\"chart-hourly\"), d = $(\"chart-daily\");\n  if (h) h.innerHTML = obsChartSvg(ts.hourly24h || [], chartUi);\n  if (d) d.innerHTML = obsChartSvg(ts.daily14d || [], chartUi);\n  var tr = $(\"chart-trunc\");\n  if (tr) tr.hidden = !ts.hourlyTruncated;\n}\ndocument.querySelectorAll(\"button[data-range]\").forEach(function (btn) {\n  btn.addEventListener(\"click\", function () {\n    var range = btn.getAttribute(\"data-range\");\n    document.querySelectorAll(\"button[data-range]\").forEach(function (b) { b.setAttribute(\"aria-pressed\", b === btn ? \"true\" : \"false\"); });\n    var h = $(\"chart-hourly\"), d = $(\"chart-daily\");\n    if (h) h.hidden = range !== \"hourly\";\n    if (d) d.hidden = range !== \"daily\";\n  });\n});\nfunction renderPerf(d) {\n  var p = d.performance;\n  if (!p) return;\n  setText(\"perf-conv\", p.conversionLabel);\n  setText(\"perf-conv-sub\", d.dumps > 0 ? fillT(UI.kpiConvSub, { dumps: d.dumpsLabel, requests: d.requestsLabel }) : fillT(UI.kpiConvZero, { requests: d.requestsLabel }));\n  setText(\"perf-rate\", p.avgLabel);\n  setText(\"perf-rate-sub\", p.peakHour24h && p.peakHour24h.hour ? fillT(UI.kpiRateSub, { peak: p.peakHour24h.label + \" (\" + p.peakHour24h.requests + \")\" }) : UI.kpiRateNoPeak);\n  setText(\"perf-vol\", d.bytesLabel);\n  setText(\"perf-rot\", p.rotationWeek);\n  setText(\"perf-rot-sub\", fillT(UI.kpiRotSub, { next: p.nextWeek, when: p.nextRolloverLabel }));\n}\nvar keepPreview = document.body.dataset.previewLooted === \"1\";\nfunction applyQuota(q) {\n  if (!q) return;\n  var box = $(\"quota\");\n  if (box && q.resetsAtUtc) box.setAttribute(\"data-resets\", q.resetsAtUtc);\n  setText(\"quota-label\", q.label);\n  setText(\"quota-pct\", q.percentLabel);\n  var pct = Number(q.percentUsed) || 0;\n  var shown = (Number(q.dailyHits) > 0) ? Math.max(0.8, Math.min(100, pct)) : 0;\n  var fillEl = $(\"quota-fill\");\n  if (fillEl) fillEl.style.width = shown + \"%\";\n  var track = $(\"quota-track\");\n  if (track) track.setAttribute(\"aria-valuenow\", String(Math.round(Math.min(100, pct))));\n  var show = keepPreview || !!q.reached;\n  var banner = $(\"looted\");\n  if (banner) banner.hidden = !show;\n  if (box) box.classList.toggle(\"is-looted\", show);\n  setText(\"looted-hits\", q.dailyHitsLabel);\n  setText(\"looted-ids\", q.dailyIdentitiesLabel);\n  setText(\"looted-dumps\", q.dailyDumpsLabel);\n}\nfunction apply(data) {\n  setText(\"stat-requests\", data.requestsLabel);\n  setText(\"stat-dumps\", data.dumpsLabel);\n  setText(\"stat-identities\", data.identitiesLabel);\n  setText(\"stat-bytes\", data.bytesLabel);\n  setText(\"stat-wasted\", data.wastedLabel);\n  setText(\"stat-premium\", data.premiumLabel);\n  setText(\"stat-batches\", data.batchesLabel);\n  setText(\"stat-unique\", data.uniqueLabel);\n  setText(\"stat-reservoir\", data.reservoirLabel);\n  renderCharts(data.timeseries);\n  renderPaths(data.top_paths);\n  renderLedger(data.weekly_ledger);\n  renderPerf(data);\n  renderBarList($(\"profiles\"), (data.bot_profiles || []).map(function (p) { return { label: p.label, count: p.count, countLabel: p.countLabel, note: p.shareLabel }; }));\n  renderBarList($(\"countries\"), data.countries);\n  renderBarList($(\"operators\"), data.top_operators);\n  renderBarList($(\"lures\"), data.lures);\n  renderBarList($(\"uas\"), data.userAgents);\n  renderFeed($(\"activity\"), data.activity);\n  if (data.analytics_window) {\n    setText(\"paths-note\", fillT(UI.pathsNote, { n: data.analytics_window.sampleSizeLabel }));\n    setText(\"window-note\", fillT(UI.windowNote, { n: data.analytics_window.sampleSizeLabel, limit: String(data.analytics_window.limit) }));\n  }\n  setText(\"rotation-badge\", data.rotationBadge);\n  applyQuota(data.quota);\n}\nfunction tickCountdown() {\n  var box = $(\"quota\"), el = $(\"quota-countdown\");\n  if (!box || !el) return;\n  var end = Date.parse(box.getAttribute(\"data-resets\") || \"\");\n  if (!end) return;\n  var total = Math.floor(Math.max(0, end - Date.now()) / 1000);\n  el.textContent = Math.floor(total / 3600) + \" h \" + String(Math.floor((total % 3600) / 60)).padStart(2, \"0\") + \" min \" + String(total % 60).padStart(2, \"0\") + \" s\";\n}\nfunction refresh() {\n  if (document.hidden) return;\n  fetch(\"/api/dashboard/stats?lang=\" + LANG, { cache: \"no-store\" }).then(function (res) { return res.ok ? res.json() : null; }).then(function (data) { if (data) apply(data); }).catch(function () {});\n}\nvar sim = $(\"simulate\");\nif (sim) {\n  sim.addEventListener(\"submit\", function (event) {\n    event.preventDefault();\n    var headers = {};\n    var key = new URLSearchParams(location.search).get(\"key\");\n    if (key) headers[\"x-dashboard-key\"] = key;\n    fetch(\"/api/dashboard/simulate\", { method: \"POST\", headers: headers }).then(function () { refresh(); });\n  });\n}\nrefresh();\ntickCountdown();\nsetInterval(tickCountdown, 1000);\nsetInterval(refresh, document.body.dataset.live === \"1\" ? 10000 : 20000);\n";
function obsChartSvg(points, ui) {
  var W = 760, H = 270, L = 48, R = 14, T = 16, B = 36;
  var n = points.length;
  function e(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function fmt(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ui.sep || ","); }
  var max = 0, total = 0, i;
  for (i = 0; i < n; i++) { if (points[i].requests > max) max = points[i].requests; total += points[i].requests + points[i].dumps; }
  var step = 1;
  while (max / step > 4) step = step * (step % 3 === 1 ? 2.5 : step % 5 === 0 ? 2 : 2);
  var raw = max <= 4 ? 1 : Math.pow(10, Math.floor(Math.log(max / 4) / Math.LN10));
  var m = max / 4 / raw;
  step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * raw;
  var top = Math.max(step * 4, 4);
  if (max <= 4) { step = 1; top = 4; }
  var pw = W - L - R, ph = H - T - B, slot = pw / Math.max(n, 1);
  var out = ['<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + e(ui.aria) + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">'];
  var t;
  for (t = 0; t <= 4; t++) {
    var y = T + ph - (ph * t) / 4;
    out.push('<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (W - R) + '" y2="' + y.toFixed(1) + '" class="grid-line' + (t === 0 ? ' axis' : '') + '"/>');
    out.push('<text x="' + (L - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="tick">' + fmt((top * t) / 4) + '</text>');
  }
  var labelEvery = Math.max(1, Math.ceil(n / 8));
  for (i = 0; i < n; i++) {
    var p = points[i];
    var x0 = L + slot * i;
    var bw = Math.max(2, slot * 0.66);
    var bx = x0 + (slot - bw) / 2;
    var hReq = (p.requests / top) * ph;
    var hDump = (p.dumps / top) * ph;
    var tip = p.label + " \u00B7 " + ui.req + " : " + fmt(p.requests) + " \u00B7 " + ui.dumps + " : " + fmt(p.dumps) + " \u00B7 " + ui.ids + " : " + fmt(p.identities);
    out.push('<g class="bar"><title>' + e(tip) + '</title><rect x="' + x0.toFixed(1) + '" y="' + T + '" width="' + slot.toFixed(1) + '" height="' + ph + '" class="hit"/>');
    if (p.requests > 0) out.push('<rect x="' + bx.toFixed(1) + '" y="' + (T + ph - Math.max(hReq, 1.5)).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(hReq, 1.5).toFixed(1) + '" class="s-req"/>');
    if (p.dumps > 0) out.push('<rect x="' + (bx + bw * 0.22).toFixed(1) + '" y="' + (T + ph - Math.max(hDump, 1.5)).toFixed(1) + '" width="' + (bw * 0.56).toFixed(1) + '" height="' + Math.max(hDump, 1.5).toFixed(1) + '" class="s-dump"/>');
    out.push('</g>');
    if (i % labelEvery === 0 || i === n - 1 && labelEvery === 1) out.push('<text x="' + (x0 + slot / 2).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" class="tick">' + e(p.tick) + '</text>');
  }
  if (total === 0) out.push('<text x="' + (L + pw / 2) + '" y="' + (T + ph / 2) + '" text-anchor="middle" class="empty">' + e(ui.empty) + '</text>');
  out.push('</svg>');
  return out.join("");
}

// ---- v5 observatory analytics: computed from the existing activity window + daily counters, zero extra per-hit writes ----
var ANALYTICS_LIMIT = 2000;
var ANALYTICS_TTL = 18e4;
var SQL_SELECT_WINDOW = "SELECT ts, lure, country, ua, identities, bytes, dump, asn_org, path FROM activity ORDER BY id DESC LIMIT " + ANALYTICS_LIMIT;
var SQL_SELECT_DAYS = "SELECT key, n FROM counters WHERE key LIKE 'day:%' ORDER BY key DESC LIMIT 420";
var BOT_PROFILES = [
  { key: "phishing_tg", fr: "Scanners phishing & Telegram", en: "Phishing & Telegram scanners" },
  { key: "secrets_vuln", fr: "Scanners de secrets & failles web", en: "Secrets & web-vulnerability scanners" },
  { key: "data_api", fr: "Aspirateurs de bases & API", en: "Database & API harvesters" },
  { key: "crawlers", fr: "Crawlers IA & indexeurs", en: "AI crawlers & indexers" },
  { key: "clients", fr: "Scripts & clients automatis\u00E9s", en: "Scripts & automated clients" },
  { key: "other", fr: "Autres sondes", en: "Other probes" }
];
var PATH_CATEGORIES = {
  recon: { fr: "Recon", en: "Recon" },
  config: { fr: "Config", en: "Config" },
  phishing: { fr: "Phishing/TG", en: "Phishing/TG" },
  backup: { fr: "Sauvegarde", en: "Backup" },
  api: { fr: "API", en: "API" }
};
var SCANNER_UA = /censys|shodan|leakix|palo alto|binaryedge|onyphe|netcraft|nuclei|sqlmap|nikto|masscan|nmap|zgrab|wpscan|dirsearch|dirbuster|gobuster|ffuf|feroxbuster|burp|acunetix|nessus|openvas|qualys/i;
var CRAWLER_UA = /urlscan|gptbot|openai bot|claudebot|bytespider|googlebot|bingbot|yandexbot|baiduspider|petalbot|duckduckbot|applebot|meta crawler|twitterbot|semrushbot|ahrefsbot|mj12bot|dotbot|dataforseobot/i;
var CLIENT_UA = /python|httpx|aiohttp|go-http-client|curl|wget|libwww|okhttp|scrapy|node http client|java|apache-httpclient|headlesschrome|playwright|puppeteer|phantomjs/i;
var PHISH_PATH = /(?:^|\/)(?:tg|telegram|bot|sendmail|send|sendto|mail|mailer|notify|webhook|process|ajax|post|submit|gate)\.(?:php|js)$|^(?:\/(?:js|static|assets|assets\/js|public|scripts|telegram|tg))?\/(?:action|handler|api|app|main|script|settings|token|config|result|results|index)\.(?:php|js)$/i;
var DATA_PATH = /^\/(?:backups?|api|graphql|openapi\.json|swagger\.json|exports?|dumps?|sql|v1\/users|v2\/users)(?:\/|$|\.)|\/(?:users|clients|customers|dump|backup|data)\.json$|\.(?:sql|csv|jsonl|bak|zip|gz|tar|7z|rar)$/i;
var SECRET_PATH = /^\/(?:phpinfo|info\.php|adminer|\.npmrc|wp-json|\.env|\.git|\.aws|\.ssh|\.htaccess|\.htpasswd|\.ds_store|\.vscode|\.docker|config\.(?:json|ya?ml|php|ini|bak)|debug|wp-(?:login|admin|config|content|includes)|xmlrpc|phpmyadmin|pma|admin|login|actuator|server-status|server-info|cgi-bin|vendor|docker-compose|id_rsa|web\.config)/i;
var DATA_LURES = /* @__PURE__ */ new Set(["users_list", "users_detail", "wallets_list", "wallets_detail", "export_csv", "sql_dump", "csv_dump", "jsonl_dump", "csv_export", "jsonl_export", "api_export", "combo_list", "fullz_sheet", "cards_dump", "wallet_backup", "openapi_spec", "backups_index", "graphql"]);
var SECRET_LURES = /* @__PURE__ */ new Set(["env_file", "config_json", "debug_config", "git_config", "git_head", "wp_login", "phpmyadmin", "admin", "login", "wp_xmlrpc", "wp_config", "wp_users", "aws_creds", "docker_config", "npmrc", "phpinfo", "actuator_env", "actuator_health", "server_status", "ds_store", "debug_vars", "adminer"]);
var BACKUP_LURES = /* @__PURE__ */ new Set(["sql_dump", "csv_dump", "jsonl_dump", "backups_index", "export_csv", "csv_export", "jsonl_export", "combo_list", "fullz_sheet", "cards_dump", "wallet_backup"]);
var API_LURES = /* @__PURE__ */ new Set(["users_list", "users_detail", "wallets_list", "wallets_detail", "openapi_spec", "graphql", "api_export"]);
var CONFIG_LURES = /* @__PURE__ */ new Set(["env_file", "config_json", "debug_config", "git_config", "git_head"]);
function classifyHit(hit) {
  const path = String(hit.path || "").split(/[?#]/)[0];
  const lure = String(hit.lure || "");
  const ua = String(hit.ua || "");
  if (SCANNER_UA.test(ua)) return "secrets_vuln";
  if (PHISH_PATH.test(path)) return "phishing_tg";
  if (CRAWLER_UA.test(ua)) return "crawlers";
  if (Number(hit.dump) === 1 || hit.dump === true || DATA_PATH.test(path) || DATA_LURES.has(lure)) return "data_api";
  if (SECRET_PATH.test(path) || SECRET_LURES.has(lure)) return "secrets_vuln";
  if (CLIENT_UA.test(ua)) return "clients";
  return "other";
}
function pathCategory(path, lure) {
  const p = String(path || "").split(/[?#]/)[0];
  if (PHISH_PATH.test(p)) return "phishing";
  if (/^\/(?:backups?|dumps?|exports?|sql)(?:\/|$)|\/(?:users|clients|customers|dump|backup|data)\.json$|\.(?:sql|csv|jsonl|bak|zip|gz|tar|7z|rar)$/i.test(p)) return "backup";
  if (/^\/(?:api|graphql|openapi\.json|swagger\.json|v1\/users|v2\/users)(?:\/|$)/i.test(p)) return "api";
  if (SECRET_PATH.test(p) && !/^\/(?:wp-|phpinfo|info\.php|adminer|phpmyadmin|pma|admin|login|xmlrpc|cgi-bin|actuator|server-)/i.test(p)) return "config";
  if (!p) {
    if (BACKUP_LURES.has(lure)) return "backup";
    if (API_LURES.has(lure)) return "api";
    if (CONFIG_LURES.has(lure)) return "config";
  }
  return "recon";
}
function isoWeekOfDay(day) {
  const d = /* @__PURE__ */ new Date(day + "T12:00:00Z");
  return Number.isNaN(d.getTime()) ? null : rotationKeys(d).week;
}
function nextMondayUtc(now) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dow = d.getUTCDay() || 7;
  return new Date(d.getTime() + (8 - dow) * 864e5);
}
var cleanMemo = /* @__PURE__ */ new Map();
function cleanCached(value, max) {
  if (typeof value !== "string") return null;
  const k = max + "|" + value;
  let v = cleanMemo.get(k);
  if (v === void 0) {
    v = storedText(value, max);
    if (cleanMemo.size > 5e3) cleanMemo.clear();
    cleanMemo.set(k, v);
  }
  return v;
}
function buildAnalyticsBase(rows, dayRows, now) {
  const hourStart = Math.floor(now.getTime() / 36e5) * 36e5;
  const hours = [];
  const hourIdx = /* @__PURE__ */ new Map();
  for (let i = 23; i >= 0; i--) {
    const t = new Date(hourStart - i * 36e5).toISOString();
    const b = { t, requests: 0, dumps: 0, identities: 0 };
    hours.push(b);
    hourIdx.set(t.slice(0, 13), b);
  }
  const memo = /* @__PURE__ */ new Map();
  const pathCounts = /* @__PURE__ */ new Map();
  const profileCounts = /* @__PURE__ */ new Map();
  const operatorCounts = /* @__PURE__ */ new Map();
  const countrySet = /* @__PURE__ */ new Set();
  const winDays = /* @__PURE__ */ new Map();
  let pathTotal = 0;
  let oldest = null;
  for (const row of rows) {
    const ts = typeof row.ts === "string" ? row.ts : "";
    const dump = Number(row.dump) === 1 ? 1 : 0;
    const ids = Number(row.identities) || 0;
    const b = hourIdx.get(ts.slice(0, 13));
    if (b) { b.requests++; b.dumps += dump; b.identities += ids; }
    const dk = ts.slice(0, 10);
    if (dk.length === 10) {
      const w = winDays.get(dk) || { requests: 0, dumps: 0, identities: 0 };
      w.requests++; w.dumps += dump; w.identities += ids;
      winDays.set(dk, w);
    }
    if (ts && (oldest === null || ts < oldest)) oldest = ts;
    const path = cleanCached(row.path, 64);
    const lure = String(row.lure || "");
    const ua = String(row.ua || "");
    const mk = path + "|" + lure + "|" + ua + "|" + dump;
    let cls = memo.get(mk);
    if (!cls) {
      cls = { profile: classifyHit({ path, lure, ua, dump }), category: pathCategory(path, lure) };
      memo.set(mk, cls);
    }
    profileCounts.set(cls.profile, (profileCounts.get(cls.profile) || 0) + 1);
    if (path) {
      const pc = pathCounts.get(path) || { path, count: 0, category: cls.category };
      pc.count++;
      pathCounts.set(path, pc);
      pathTotal++;
    }
    const op = cleanCached(row.asn_org, 48);
    if (op) operatorCounts.set(op, (operatorCounts.get(op) || 0) + 1);
    if (row.country && row.country !== "LOCAL") countrySet.add(String(row.country));
  }
  const counterDays = /* @__PURE__ */ new Map();
  for (const r of dayRows) {
    const m = /^day:(\d{4}-\d{2}-\d{2}):(hits|identities|dumps)$/.exec(String(r.key));
    if (!m) continue;
    const e = counterDays.get(m[1]) || {};
    e[m[2]] = Number(r.n) || 0;
    counterDays.set(m[1], e);
  }
  const daily = [];
  const todayMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  for (let i = 13; i >= 0; i--) {
    const day = new Date(todayMs - i * 864e5).toISOString().slice(0, 10);
    const c = counterDays.get(day);
    const w = winDays.get(day);
    if (c && c.hits !== void 0) daily.push({ t: day, requests: c.hits, dumps: c.dumps || 0, identities: c.identities || 0 });
    else daily.push({ t: day, requests: w ? w.requests : 0, dumps: w ? w.dumps : 0, identities: w ? w.identities : 0 });
  }
  const weeks = /* @__PURE__ */ new Map();
  const bump = (day, v) => {
    const wk = isoWeekOfDay(day);
    if (!wk) return;
    const e = weeks.get(wk) || { week: wk, requests: 0, dumps: 0, identities: 0 };
    e.requests += v.requests; e.dumps += v.dumps; e.identities += v.identities;
    weeks.set(wk, e);
  };
  for (const [day, c] of counterDays) bump(day, { requests: c.hits || 0, dumps: c.dumps || 0, identities: c.identities || 0 });
  const seenWeeks = new Set([...weeks.keys()]);
  for (const [day, w] of winDays) if (!counterDays.has(day) && !seenWeeks.has(isoWeekOfDay(day))) bump(day, w);
  const current = rotationKeys(now).week;
  if (!weeks.has(current)) weeks.set(current, { week: current, requests: 0, dumps: 0, identities: 0 });
  const ledger = [...weeks.values()].sort((a, b) => a.week < b.week ? 1 : a.week > b.week ? -1 : 0).slice(0, 12).map((w) => ({ ...w, active: w.week === current }));
  return {
    at: now.getTime(),
    sampleSize: rows.length,
    windowLimit: ANALYTICS_LIMIT,
    windowStart: oldest,
    truncated: rows.length >= ANALYTICS_LIMIT,
    hours,
    daily,
    ledger,
    pathTotal,
    paths: [...pathCounts.values()].sort((a, b) => b.count - a.count || (a.path < b.path ? -1 : 1)).slice(0, 12),
    profileCounts,
    operators: [...operatorCounts.entries()].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).slice(0, 8),
    operatorCount: operatorCounts.size,
    countryCount: countrySet.size
  };
}
var analyticsCache = null;
async function readAnalytics(db, environment) {
  const now = /* @__PURE__ */ new Date();
  if (!db) return buildAnalyticsBase([], [], now);
  if (environment === "production" && analyticsCache && now.getTime() - analyticsCache.at < ANALYTICS_TTL) return analyticsCache.base;
  try {
    const win = await db.prepare(SQL_SELECT_WINDOW).bind().all();
    const days = await db.prepare(SQL_SELECT_DAYS).bind().all();
    const base = buildAnalyticsBase(win.results ?? [], days.results ?? [], now);
    if (environment === "production") analyticsCache = { at: now.getTime(), base };
    return base;
  } catch {
    return buildAnalyticsBase([], [], now);
  }
}
var fmtMemo = /* @__PURE__ */ new Map();
function fmtCache(key, make) {
  let f = fmtMemo.get(key);
  if (!f) { f = make(); fmtMemo.set(key, f); }
  return f;
}
function pct1(part, whole) {
  return whole > 0 ? Math.round(part / whole * 1e3) / 10 : 0;
}
function labelAnalytics(base, raw, lang) {
  const copy = OBS[lang];
  const num = (n) => formatNum(n, lang);
  const hourly = base.hours.map((h) => {
    const hh = h.t.slice(11, 13);
    return { t: h.t, label: lang === "en" ? hh + ":00 UTC" : hh + " h UTC", tick: lang === "en" ? hh + ":00" : hh + " h", requests: h.requests, dumps: h.dumps, identities: h.identities };
  });
  const dayFmt = fmtCache("day" + lang, () => new Intl.DateTimeFormat(localeOf(lang), { day: "numeric", month: "short", timeZone: "UTC" }));
  const daily = base.daily.map((d) => {
    const lbl = dayFmt.format(/* @__PURE__ */ new Date(d.t + "T12:00:00Z"));
    return { t: d.t, label: lbl, tick: lbl, requests: d.requests, dumps: d.dumps, identities: d.identities };
  });
  const top_paths = base.paths.map((p) => ({
    path: p.path,
    count: p.count,
    share: pct1(p.count, base.pathTotal),
    category: p.category,
    categoryLabel: PATH_CATEGORIES[p.category][lang],
    countLabel: num(p.count),
    shareLabel: percentLabel(pct1(p.count, base.pathTotal), lang)
  }));
  const profileTotal = [...base.profileCounts.values()].reduce((a, b) => a + b, 0);
  const bot_profiles = BOT_PROFILES.map((b) => {
    const count = base.profileCounts.get(b.key) || 0;
    const share = pct1(count, profileTotal);
    return { key: b.key, labelFr: b.fr, labelEn: b.en, label: b[lang], count, share, countLabel: num(count), shareLabel: percentLabel(share, lang) };
  }).sort((a, b) => b.count - a.count || BOT_PROFILES.findIndex((x) => x.key === a.key) - BOT_PROFILES.findIndex((x) => x.key === b.key));
  const weekly_ledger = base.ledger.map((w) => ({
    week: w.week,
    requests: w.requests,
    dumps: w.dumps,
    identities: w.identities,
    active: w.active,
    requestsLabel: num(w.requests),
    dumpsLabel: num(w.dumps),
    identitiesLabel: num(w.identities),
    statusLabel: w.active ? copy.statusActive : copy.statusArchived
  }));
  const total24 = hourly.reduce((a, h) => a + h.requests, 0);
  let peak = null;
  for (const h of hourly) if (h.requests > 0 && (!peak || h.requests > peak.requests)) peak = h;
  const conversionRate = raw.requests > 0 ? Math.round(raw.dumps / raw.requests * 1e4) / 100 : 0;
  const now = /* @__PURE__ */ new Date();
  const nextMonday = nextMondayUtc(now);
  const nextWeek = rotationKeys(nextMonday).week;
  const avg = Math.round(total24 / 24 * 10) / 10;
  const performance = {
    conversionRate,
    conversionLabel: percentLabel(conversionRate, lang),
    avgPerHour24h: avg,
    avgLabel: fmtCache("avg" + lang, () => new Intl.NumberFormat(localeOf(lang), { minimumFractionDigits: 1, maximumFractionDigits: 1 })).format(avg),
    peakHour24h: peak ? { hour: peak.t, label: peak.label, requests: peak.requests } : { hour: null, label: null, requests: 0 },
    uniqueOperators: base.operatorCount,
    uniqueCountries: base.countryCount,
    requests24h: total24,
    rotationWeek: rotationKeys(now).week,
    nextWeek,
    nextRolloverUtc: nextMonday.toISOString(),
    nextRolloverLabel: timeLabel(nextMonday.toISOString(), lang)
  };
  return {
    timeseries: { hourly24h: hourly, daily14d: daily, hourlyTruncated: base.truncated && base.windowStart !== null && base.windowStart > hourly[0].t },
    top_paths,
    bot_profiles,
    performance,
    weekly_ledger,
    top_operators: named(base.operators, (name) => name, lang),
    analytics_window: { sampleSize: base.sampleSize, limit: base.windowLimit, since: base.windowStart, sampleSizeLabel: num(base.sampleSize) }
  };
}
// ---- v7: bulk dump engine (lean deterministic rows, streamed; per-download canary tokens) ----
var BK_WORDS = "abandon ability able about above absent absorb abstract absurd abuse access accident account accuse achieve acid acoustic acquire across act action actor actress actual adapt add addict address adjust admit adult advance advice aerobic affair afford afraid again age agent agree ahead aim air airport aisle alarm album alcohol alert alien all alley allow almost alone alpha already also alter always amateur amazing among amount amused analyst anchor ancient anger angle angry animal ankle announce annual another answer antenna antique anxiety any apart apology appear apple approve april arch arctic area arena argue arm armed armor army around arrange arrest arrive arrow art artefact artist artwork ask aspect assault asset assist assume asthma athlete atom attack attend attitude attract auction audit august aunt author auto autumn average avocado avoid awake aware away awesome awful awkward axis baby bachelor bacon badge bag balance balcony ball bamboo banana banner bar barely bargain barrel base basic basket battle beach bean beauty because become beef before begin behave behind believe below belt bench benefit best betray better between beyond bicycle bid bike bind biology bird birth bitter black blade blame blanket blast bleak bless blind blood blossom blouse blue blur blush board boat body boil bomb bone bonus book boost border boring borrow boss bottom bounce box boy bracket brain brand brass brave bread breeze brick bridge brief bright bring brisk broccoli broken bronze broom brother brown brush bubble buddy budget buffalo build bulb bulk bullet bundle bunker burden burger burst bus business busy butter buyer buzz cabbage cabin cable cactus cage cake call calm camera camp can canal cancel candy cannon canoe canvas canyon capable capital captain car carbon card cargo carpet carry cart case cash casino castle casual cat catalog catch category cattle caught cause caution cave ceiling celery cement census century cereal certain chair chalk champion change chaos chapter charge chase chat cheap check cheese chef cherry chest chicken chief child chimney choice choose chronic chuckle chunk churn cigar cinnamon circle citizen city civil claim clap clarify claw clay clean clerk clever click client cliff climb clinic clip clock clog close cloth cloud clown club clump cluster clutch coach coast coconut code coffee coil coin collect color column combine come comfort comic common company concert conduct confirm congress connect consider control convince cook cool copper copy coral core corn correct cost cotton couch country couple course cousin cover coyote crack cradle craft cram crane crash crater crawl crazy cream credit creek crew cricket crime crisp critic crop cross crouch crowd crucial cruel cruise crumble crunch crush cry crystal cube culture cup cupboard curious current curtain curve cushion custom cute cycle dad damage damp dance danger daring dash daughter dawn day deal debate debris decade december decide decline decorate decrease deer defense define defy degree delay deliver demand demise denial dentist deny depart depend deposit depth deputy derive describe desert design desk despair destroy detail detect develop device devote diagram dial diamond diary dice diesel diet differ digital dignity dilemma dinner dinosaur direct dirt disagree discover disease dish dismiss disorder display distance divert divide divorce dizzy doctor document dog doll dolphin domain donate donkey donor door dose double dove draft dragon drama drastic draw dream dress drift drill drink drip drive drop drum dry duck dumb dune during dust dutch duty dwarf dynamic eager eagle early earn earth easily east easy echo ecology economy edge edit educate effort egg eight either elbow elder electric elegant element elephant elevator elite else embark embody embrace emerge emotion employ empower empty enable enact end endless endorse enemy energy enforce engage engine enhance enjoy enlist enough enrich enroll ensure enter entire entry envelope episode equal equip era erase erode erosion error erupt escape essay essence estate eternal ethics evidence evil evoke evolve exact example excess exchange excite exclude excuse execute exercise exhaust exhibit exile exist exit exotic expand expect expire explain expose express extend extra eye eyebrow fabric face faculty fade faint faith fall false fame family famous fan fancy fantasy farm fashion fat fatal father fatigue fault favorite feature february federal fee feed feel female fence festival fetch fever few fiber fiction field figure file film filter final find fine finger finish fire firm first fiscal fish fit fitness fix flag flame flash flat flavor flee flight flip float flock floor flower fluid flush fly foam focus fog foil fold follow food foot force forest forget fork fortune forum forward fossil foster found fox fragile frame frequent fresh friend fringe frog front frost frown frozen fruit fuel fun funny furnace fury future gadget gain galaxy gallery game gap garage garbage garden garlic garment gas gasp gate gather gauge gaze general genius genre gentle genuine gesture ghost giant gift giggle ginger giraffe girl give glad glance glare glass glide glimpse globe gloom glory glove glow glue goat goddess gold good goose gorilla gospel gossip govern gown grab grace grain grant grape grass gravity great green grid grief grit grocery group grow grunt guard guess guide guilt guitar gun gym habit hair half hammer hamster hand happy harbor hard harsh harvest hat have hawk hazard head health heart heavy hedgehog height hello helmet help hen hero hidden high hill hint hip hire history hobby hockey hold hole holiday hollow home honey hood hope horn horror horse hospital host hotel hour hover hub huge human humble humor hundred hungry hunt hurdle hurry hurt husband hybrid ice icon idea identify idle ignore ill illegal illness image imitate immense immune impact impose improve impulse inch include income increase index indicate indoor industry infant inflict inform inhale inherit initial inject injury inmate inner innocent input inquiry insane insect inside inspire install intact interest into invest invite involve iron island isolate issue item ivory jacket jaguar jar jazz jealous jeans jelly jewel job join joke journey joy judge juice jump jungle junior junk just kangaroo keen keep ketchup key kick kid kidney kind kingdom kiss kit kitchen kite kitten kiwi knee knife knock know lab label labor ladder lady lake lamp language laptop large later latin laugh laundry lava law lawn lawsuit layer lazy leader leaf learn leave lecture left leg legal legend leisure lemon lend length lens leopard lesson letter level liar liberty library license life lift light like limb limit link lion liquid list little live lizard load loan lobster local lock logic lonely long loop lottery loud lounge love loyal lucky luggage lumber lunar lunch luxury lyrics machine mad magic magnet maid mail main major make mammal man manage mandate mango mansion manual maple marble march margin marine market marriage mask mass master match material math matrix matter maximum maze meadow mean measure meat mechanic medal media melody melt member memory mention menu mercy merge merit merry mesh message metal method middle midnight milk million mimic mind minimum minor minute miracle mirror misery miss mistake mix mixed mixture mobile model modify mom moment monitor monkey monster month moon moral more morning mosquito mother motion motor mountain mouse move movie much muffin mule multiply muscle museum mushroom music must mutual myself mystery myth naive name napkin narrow nasty nation nature near neck need negative neglect neither nephew nerve nest net network neutral never news next nice night noble noise nominee noodle normal north nose notable note nothing notice novel now nuclear number nurse nut oak obey object oblige obscure observe obtain obvious occur ocean october odor off offer office often oil okay old olive olympic omit once one onion online only open opera opinion oppose option orange orbit orchard order ordinary organ orient original orphan ostrich other outdoor outer output outside oval oven over own owner oxygen oyster ozone pact paddle page pair palace palm panda panel panic panther paper parade parent park parrot party pass patch path patient patrol pattern pause pave payment peace peanut pear peasant pelican pen penalty pencil people pepper perfect permit person pet phone photo phrase physical piano picnic picture piece pig pigeon pill pilot pink pioneer pipe pistol pitch pizza place planet plastic plate play please pledge pluck plug plunge poem poet point polar pole police pond pony pool popular portion position possible post potato pottery poverty powder power practice praise predict prefer prepare present pretty prevent price pride primary print priority prison private prize problem process produce profit program project promote proof property prosper protect proud provide public pudding pull pulp pulse pumpkin punch pupil puppy purchase purity purpose purse push put puzzle pyramid quality quantum quarter question quick quit quiz quote rabbit raccoon race rack radar radio rail rain raise rally ramp ranch random range rapid rare rate rather raven raw razor ready real reason rebel rebuild recall receive recipe record recycle reduce reflect reform refuse region regret regular reject relax release relief rely remain remember remind remove render renew rent reopen repair repeat replace report require rescue resemble resist resource response result retire retreat return reunion reveal review reward rhythm rib ribbon rice rich ride ridge rifle right rigid ring riot ripple risk ritual rival river road roast robot robust rocket romance roof rookie room rose rotate rough round route royal rubber rude rug rule run runway rural sad saddle sadness safe sail salad salmon salon salt salute same sample sand satisfy satoshi sauce sausage save say scale scan scare scatter scene scheme school science scissors scorpion scout scrap screen script scrub sea search season seat second secret section security seed seek segment select sell seminar senior sense sentence series service session settle setup seven shadow shaft shallow share shed shell sheriff shield shift shine ship shiver shock shoe shoot shop short shoulder shove shrimp shrug shuffle shy sibling sick side siege sight sign silent silk silly silver similar simple since sing siren sister situate six size skate sketch ski skill skin skirt skull slab slam sleep slender slice slide slight slim slogan slot slow slush small smart smile smoke smooth snack snake snap sniff snow soap soccer social sock soda soft solar soldier solid solution solve someone song soon sorry sort soul sound soup source south space spare spatial spawn speak special speed spell spend sphere spice spider spike spin spirit split spoil sponsor spoon sport spot spray spread spring spy square squeeze squirrel stable stadium staff stage stairs stamp stand start state stay steak steel stem step stereo stick still sting stock stomach stone stool story stove strategy street strike strong struggle student stuff stumble style subject submit subway success such sudden suffer sugar suggest suit summer sun sunny sunset super supply supreme sure surface surge surprise surround survey suspect sustain swallow swamp swap swarm swear sweet swift swim swing switch sword symbol symptom syrup system table tackle tag tail talent talk tank tape target task taste tattoo taxi teach team tell ten tenant tennis tent term test text thank that theme then theory there they thing this thought three thrive throw thumb thunder ticket tide tiger tilt timber time tiny tip tired tissue title toast tobacco today toddler toe together toilet token tomato tomorrow tone tongue tonight tool tooth top topic topple torch tornado tortoise toss total tourist toward tower town toy track trade traffic tragic train transfer trap trash travel tray treat tree trend trial tribe trick trigger trim trip trophy trouble truck true truly trumpet trust truth try tube tuition tumble tuna tunnel turkey turn turtle twelve twenty twice twin twist two type typical ugly umbrella unable unaware uncle uncover under undo unfair unfold unhappy uniform unique unit universe unknown unlock until unusual unveil update upgrade uphold upon upper upset urban urge usage use used useful useless usual utility vacant vacuum vague valid valley valve van vanish vapor various vast vault vehicle velvet vendor venture venue verb verify version very vessel veteran viable vibrant vicious victory video view village vintage violin virtual virus visa visit visual vital vivid vocal voice void volcano volume vote voyage wage wagon wait walk wall walnut want warfare warm warrior wash wasp waste water wave way wealth weapon wear weasel weather web wedding weekend weird welcome west wet whale what wheat wheel when where whip whisper wide width wife wild will win window wine wing wink winner winter wire wisdom wise wish witness wolf woman wonder wood wool word work world worry worth wrap wreck wrestle wrist write wrong yard year yellow you young youth zebra zero zone zoo".split(" ");
var BK_H3 = [];
var BK_H2 = [];
var BK_D2 = [];
(function bkInit() {
  for (let i = 0; i < 4096; i++) BK_H3.push(i.toString(16).padStart(3, "0"));
  for (let i = 0; i < 256; i++) BK_H2.push(i.toString(16).padStart(2, "0"));
  for (let i = 0; i < 100; i++) BK_D2.push(String(i).padStart(2, "0"));
})();
var BK_B32 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
var BK_B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
var BK_B64 = "./ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
var BK_B34 = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
var BK_PCL = "ABDEFGHJLNPQRSTUWXYZ";
var BK_SEP = ["-", " ", ""];
function bkBad(s) {
  for (let i = 0, n = s.length - 3; i < n; i++) {
    const a = s.charCodeAt(i) | 32;
    if (a === 115) {
      const b = s.charCodeAt(i + 1) | 32;
      if (b === 121 && (s.charCodeAt(i + 2) | 32) === 110) return true;
      if (b === 110 && (s.charCodeAt(i + 2) | 32) === 116 && (s.charCodeAt(i + 3) | 32) === 120) return true;
    } else if (a === 102) {
      if ((s.charCodeAt(i + 1) | 32) === 97 && (s.charCodeAt(i + 2) | 32) === 107 && (s.charCodeAt(i + 3) | 32) === 101) return true;
    } else if (a === 120 || a === 121 || a === 122) {
      const b = s.charCodeAt(i + 1) | 32;
      if (a === 122 && b === 122) return true;
      if (b === 112) {
        const c = s.charCodeAt(i + 2) | 32;
        if (c === 114 && (s.charCodeAt(i + 3) | 32) === 118) return true;
        if (c === 117 && (s.charCodeAt(i + 3) | 32) === 98) return true;
      }
    }
  }
  return false;
}
function bkSlug(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
}
var BK_LOCS = (function () {
  const L = function (o) {
    o.fmS = o.fm.map(bkSlug);
    o.ffS = o.ff.map(bkSlug);
    o.lnS = o.ln.map(bkSlug);
    return o;
  };
  const zipRange = function (lo, hi) { return function (r) { return String(lo + r() % (hi - lo + 1)); }; };
  const ukPost = function (area, maxd) {
    return function (r) {
      const x = r();
      return area + (1 + x % maxd) + " " + (1 + (x >>> 8) % 9) + BK_PCL[(x >>> 14) % BK_PCL.length] + BK_PCL[(x >>> 19) % BK_PCL.length];
    };
  };
  return [
    L({ code: "US", country: "United States", w: 28, iban: null, ph: "US",
      fm: ["James", "Robert", "John", "Michael", "David", "William", "Richard", "Joseph", "Thomas", "Christopher", "Daniel", "Matthew", "Anthony", "Mark", "Steven", "Andrew", "Kevin", "Brian", "Ryan", "Eric"],
      ff: ["Mary", "Patricia", "Jennifer", "Linda", "Elizabeth", "Barbara", "Susan", "Jessica", "Sarah", "Karen", "Lisa", "Nancy", "Emily", "Ashley", "Megan", "Rachel", "Amanda", "Laura", "Heather", "Nicole"],
      ln: ["Walker", "Hayes", "Bennett", "Powell", "Long", "Patterson", "Hughes", "Flores", "Butler", "Simmons", "Foster", "Bryant", "Alexander", "Russell", "Griffin", "Myers", "Ford", "Hamilton", "Graham", "Sullivan", "West", "Cole", "Turner", "Brooks", "Ross", "Price", "Wood", "Barnes", "Fisher", "Reynolds", "Gibson", "Marshall", "Owens", "Webb", "Stone", "Murphy"],
      cities: [["Austin", zipRange(78701, 78759)], ["Madison", zipRange(53703, 53726)], ["Boise", zipRange(83702, 83716)], ["Raleigh", zipRange(27601, 27616)], ["Spokane", zipRange(99201, 99224)], ["Tulsa", zipRange(74103, 74137)], ["Reno", zipRange(89501, 89523)], ["Lincoln", zipRange(68502, 68528)]],
      streets: ["Maple", "Oak", "Cedar", "Elm", "Pine", "Washington", "Lake", "Hillcrest", "Sunset", "Jefferson", "Madison", "Walnut", "Highland", "Ridge"],
      sfx: ["St", "Ave", "Rd", "Dr", "Ln", "Blvd", "Ct"],
      line: function (r, loc) { const x = r(); return (100 + x % 9800) + " " + loc.streets[(x >>> 14) % loc.streets.length] + " " + loc.sfx[(x >>> 22) % loc.sfx.length] + ((x >>> 27) % 7 === 0 ? " Apt " + (1 + (x >>> 8) % 40) + "B" : ""); } }),
    L({ code: "GB", country: "United Kingdom", w: 18, iban: "GB", ph: "GB",
      fm: ["Oliver", "George", "Harry", "Jack", "Jacob", "Charlie", "Oscar", "Henry", "Alfie", "Leo", "Freddie", "Archie", "Thomas", "William", "Joshua", "Daniel", "Callum", "Liam", "Ryan", "Ethan"],
      ff: ["Amelia", "Isla", "Ava", "Mia", "Emily", "Grace", "Lily", "Chloe", "Sophie", "Evie", "Poppy", "Ella", "Hannah", "Charlotte", "Megan", "Holly", "Jessica", "Lucy", "Freya", "Rebecca"],
      ln: ["Clarke", "Wright", "Green", "Hall", "Wood", "Turner", "Parker", "Collins", "Edwards", "Campbell", "Mitchell", "Roberts", "Carter", "Phillips", "Shaw", "Barnes", "Fisher", "Murray", "Wallace", "Holmes", "Palmer", "Hunt", "Reid", "Bailey", "Cooper", "Harrison", "Knight", "Lloyd", "Morgan", "Pearson", "Stevens", "Watson", "Webster", "Ward", "Hudson"],
      cities: [["Manchester", ukPost("M", 40)], ["Bristol", ukPost("BS", 40)], ["Leeds", ukPost("LS", 28)], ["York", ukPost("YO", 32)], ["Exeter", ukPost("EX", 5)], ["Norwich", ukPost("NR", 14)], ["Bath", ukPost("BA", 2)], ["Oxford", ukPost("OX", 4)]],
      streets: ["Church", "Station", "Victoria", "Park", "Mill", "King", "Queen", "Green", "Manor", "Albert", "Windsor", "York", "Orchard", "High"],
      sfx: ["Road", "Street", "Lane", "Close", "Avenue", "Gardens"],
      line: function (r, loc) { const x = r(); return ((x >>> 25) % 8 === 0 ? "Flat " + (1 + x % 12) + ", " : "") + (1 + (x >>> 4) % 180) + " " + loc.streets[(x >>> 12) % loc.streets.length] + " " + loc.sfx[(x >>> 19) % loc.sfx.length]; } }),
    L({ code: "CH", country: "Switzerland", w: 16, iban: "CH", ph: "CH",
      fm: ["Lukas", "Noah", "Finn", "Leon", "Elias", "Julian", "Samuel", "Andreas", "Stefan", "Markus", "Jonas", "Reto", "Beat", "Urs", "Daniel", "Thomas"],
      ff: ["Lena", "Mia", "Emma", "Sofia", "Laura", "Nina", "Clara", "Anna", "Martina", "Julia", "Sandra", "Elena", "Sabrina", "Nadja", "Corinne", "Rahel"],
      ln: ["Meier", "Schmid", "Keller", "Weber", "Huber", "Steiner", "Gerber", "Baumann", "Frei", "Roth", "Berger", "Kuhn", "Blum", "Vogt", "Graf", "Wyss", "Fuchs", "Brunner", "Hofer", "Pfister", "Vogel", "Bucher", "Zimmermann", "Zürcher", "Haller", "Wirz", "Ammann", "Lüthi", "Ott", "Schneider", "Moser", "Bachmann", "Hess"],
      cities: [["Basel", zipRange(4001, 4059)], ["Bern", zipRange(3000, 3027)], ["Lucerne", zipRange(6003, 6020)], ["Winterthur", zipRange(8400, 8411)], ["Thun", zipRange(3600, 3646)]],
      streets: ["Bahnhofstrasse", "Dorfstrasse", "Hauptstrasse", "Kirchgasse", "Schulhausstrasse", "Seestrasse", "Bergstrasse", "Gartenweg", "Industriestrasse", "Rosenweg", "Birkenweg", "Poststrasse"],
      line: function (r, loc) { const x = r(); return loc.streets[x % loc.streets.length] + " " + (1 + (x >>> 8) % 80); } }),
    L({ code: "CH", country: "Switzerland", w: 10, iban: "CH", ph: "CH",
      fm: ["Julien", "Nicolas", "Alexandre", "Maxime", "Yannick", "Cédric", "Olivier", "Sébastien", "Mathieu", "Gaël", "Loïc", "Pascal"],
      ff: ["Céline", "Sandrine", "Valérie", "Aurélie", "Nathalie", "Laetitia", "Stéphanie", "Mélanie", "Florence", "Corinne", "Séverine", "Anne"],
      ln: ["Rochat", "Favre", "Chevalley", "Pasche", "Cuendet", "Dufour", "Jaccard", "Mermoud", "Pittet", "Perret", "Bovet", "Genoud", "Rey", "Currat", "Progin", "Ducret", "Martin", "Bonvin", "Duc", "Pythoud"],
      cities: [["Lausanne", zipRange(1000, 1018)], ["Sion", zipRange(1950, 1964)]],
      streets: ["Rue du Lac", "Avenue de la Gare", "Chemin des Vignes", "Rue de la Paix", "Route de Cossonay", "Chemin du Bois", "Rue du Midi", "Avenue de Rumine", "Place du Marché", "Rue Centrale"],
      line: function (r, loc) { const x = r(); return loc.streets[x % loc.streets.length] + " " + (1 + (x >>> 8) % 60); } }),
    L({ code: "CH", country: "Switzerland", w: 4, iban: "CH", ph: "CH",
      fm: ["Marco", "Luca", "Matteo", "Davide", "Fabio", "Mauro", "Paolo", "Simone"],
      ff: ["Chiara", "Elisa", "Giulia", "Silvia", "Francesca", "Monica", "Federica", "Sara"],
      ln: ["Bernasconi", "Bianchi", "Ferrari", "Rossi", "Conti", "Pedrazzi", "Lombardi", "Ghielmetti", "Monti", "Cattaneo", "Tognola", "Rezzonico"],
      cities: [["Lugano", zipRange(6900, 6908)]],
      streets: ["Via Nassa", "Via Pretorio", "Via Cantonale", "Via Motta", "Via San Gottardo", "Via Besso", "Viale Cattaneo", "Via Canova"],
      line: function (r, loc) { const x = r(); return loc.streets[x % loc.streets.length] + " " + (1 + (x >>> 8) % 50); } }),
    L({ code: "FR", country: "France", w: 24, iban: "FR", ph: "FR",
      fm: ["Lucas", "Hugo", "Louis", "Nathan", "Enzo", "Raphaël", "Arthur", "Ethan", "Adam", "Paul", "Tom", "Antoine", "Julien", "Maxime", "Thomas", "Nicolas", "Pierre", "Mathieu", "Romain", "Baptiste"],
      ff: ["Camille", "Manon", "Léa", "Chloé", "Jade", "Louise", "Alice", "Lina", "Rose", "Juliette", "Inès", "Sarah", "Anna", "Emma", "Marie", "Clémence", "Pauline", "Océane", "Élodie", "Margaux"],
      ln: ["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Petit", "Durand", "Leroy", "Moreau", "Simon", "Laurent", "Michel", "Garcia", "Bertrand", "Roux", "Vincent", "Fournier", "Morel", "Girard", "Andre", "Mercier", "Dupont", "Lambert", "Blanc", "Guerin", "Faure", "Rousseau", "Fontaine", "Chevalier", "Perrin", "Gauthier", "Lemaire", "Barbier", "Colin"],
      cities: [["Lyon", zipRange(69001, 69009)], ["Nantes", zipRange(44000, 44300)], ["Lille", zipRange(59000, 59800)], ["Toulouse", zipRange(31000, 31500)], ["Rennes", zipRange(35000, 35700)], ["Dijon", zipRange(21000, 21000)], ["Bordeaux", zipRange(33000, 33800)], ["Grenoble", zipRange(38000, 38100)]],
      streets: ["rue de la République", "avenue Jean Jaurès", "rue Victor Hugo", "boulevard Gambetta", "rue Pasteur", "rue du Moulin", "chemin des Écoles", "place de la Mairie", "rue des Lilas", "rue Nationale", "allée des Tilleuls", "rue du Général Leclerc"],
      line: function (r, loc) { const x = r(); return (1 + x % 120) + " " + loc.streets[(x >>> 8) % loc.streets.length]; } })
  ];
})();
var BK_LOC_W = (function () {
  const out = [];
  for (const l of BK_LOCS) for (let i = 0; i < l.w; i++) out.push(l);
  return out;
})();
var BK_WORDS_PW = ["dragon", "monkey", "soccer", "sunshine", "princess", "football", "welcome", "freedom", "bitcoin", "letmein", "shadow", "master", "hunter", "summer", "winter", "secret"];
var BK_SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
var BK_TX_WORDS = null;
function bkMix(x) {
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b);
  return (x ^ x >>> 16) >>> 0;
}
var BK_L = 0;
var BK_R = 0;
function bkEnc(k, l, r) {
  for (let i = 0; i < 4; i++) {
    const t = (l ^ bkMix((r ^ k[i]) >>> 0)) >>> 0;
    l = r;
    r = t;
  }
  BK_L = l;
  BK_R = r;
}
function bkDec(k, l, r) {
  for (let i = 3; i >= 0; i--) {
    const p = (r ^ bkMix((l ^ k[i]) >>> 0)) >>> 0;
    r = l;
    l = p;
  }
  BK_L = l;
  BK_R = r;
}
function bkKeys(secret) {
  const s = keySeed("canary-v1:" + (secret || "dev-canary"));
  const k0 = Number(s & 0xffffffffn) >>> 0;
  const k1 = Number(s >> 32n & 0xffffffffn) >>> 0;
  return [k0, k1, bkMix(k0 ^ 0x9e3779b9), bkMix(k1 ^ 0x7f4a7c15)];
}
function bkHex8(n) {
  return BK_H3[n >>> 20 & 4095] + BK_H3[n >>> 8 & 4095] + BK_H2[n & 255];
}
function bkTokHex(spec, idx) {
  bkEnc(spec.k, spec.batchHi, (spec.batchLo4 << 24 | idx) >>> 0);
  return bkHex8(BK_L) + bkHex8(BK_R);
}
function bkTok36(spec, idx) {
  bkEnc(spec.k, spec.batchHi, (spec.batchLo4 << 24 | idx) >>> 0);
  return BK_L.toString(36).padStart(7, "0") + BK_R.toString(36).padStart(7, "0");
}
function bkFromTokHex(k, tok) {
  const l = parseInt(tok.slice(0, 8), 16) >>> 0;
  const r = parseInt(tok.slice(8, 16), 16) >>> 0;
  bkDec(k, l, r);
  return { batchHi: BK_L, batchLo4: BK_R >>> 24, idx: BK_R & 16777215 };
}
function bkFromTok36(k, tok) {
  const l = parseInt(tok.slice(0, 7), 36);
  const r = parseInt(tok.slice(7, 14), 36);
  if (!(l <= 4294967295) || !(r <= 4294967295)) return null;
  bkDec(k, l >>> 0, r >>> 0);
  return { batchHi: BK_L, batchLo4: BK_R >>> 24, idx: BK_R & 16777215 };
}
function bkBatchId(hi, lo4) {
  return bkHex8(hi) + lo4.toString(16);
}
function bkHex(r, n) {
  let out = "";
  while (out.length < n) {
    const x = r();
    out += BK_H3[x & 4095] + BK_H3[x >>> 12 & 4095] + BK_H2[x >>> 24];
  }
  return out.length > n ? out.slice(0, n) : out;
}
function bkPick(r, alpha, n, bits) {
  let out = "";
  const mask = (1 << bits) - 1;
  const per = Math.floor(32 / bits);
  while (out.length < n) {
    let x = r();
    for (let j = 0; j < per && out.length < n; j++) {
      out += alpha[x & mask];
      x >>>= bits;
    }
  }
  return out;
}
function bkB58(r, n) {
  let out = "";
  while (out.length < n) {
    let x = r();
    for (let j = 0; j < 5 && out.length < n; j++) {
      out += BK_B58[x % 58];
      x = Math.floor(x / 58);
    }
  }
  return out;
}
function bkDigits(r, n) {
  let out = "";
  while (out.length < n) {
    const x = r();
    out += BK_D2[x % 100] + BK_D2[(x >>> 7) % 100];
  }
  return out.length > n ? out.slice(0, n) : out;
}
function bkAlnum(r, n) {
  let out = "";
  while (out.length < n) {
    let x = r();
    for (let j = 0; j < 6 && out.length < n; j++) {
      out += BK_B34[x % 34];
      x = Math.floor(x / 34);
    }
  }
  return out;
}
function bkMod97(bban, cc, chk) {
  let m = 0;
  for (let i = 0; i < bban.length; i++) {
    const c = bban.charCodeAt(i);
    m = c <= 57 ? (m * 10 + c - 48) % 97 : (m * 100 + c - 55) % 97;
  }
  for (let i = 0; i < 2; i++) m = (m * 100 + cc.charCodeAt(i) - 55) % 97;
  return (m * 100 + chk) % 97;
}
function bkIban0(cc, r) {
  let bban;
  switch (cc) {
    case "CH": bban = bkDigits(r, 5) + bkAlnum(r, 12); break;
    case "FR": bban = bkDigits(r, 10) + bkAlnum(r, 11) + bkDigits(r, 2); break;
    case "DE": bban = bkDigits(r, 18); break;
    case "GB": bban = bkPick(r, "ABDEFGHJLNPQRSTUWXYZABDEFGHJLNPQ", 4, 5) + bkDigits(r, 14); break;
    case "LU": bban = bkDigits(r, 3) + bkAlnum(r, 13); break;
    case "NL": bban = bkPick(r, "ABDEFGHJLNPQRSTUWXYZABDEFGHJLNPQ", 4, 5) + bkDigits(r, 10); break;
    case "ES": bban = bkDigits(r, 20); break;
    default: bban = bkPick(r, "ABDEFGHJLNPQRSTUWXYZABDEFGHJLNPQ", 1, 5) + bkDigits(r, 10) + bkAlnum(r, 12);
  }
  let chk = 2 + r() % 97;
  if (bkMod97(bban, cc, chk) === 1) chk = chk >= 98 ? 2 : chk + 1;
  return cc + BK_D2[chk] + bban;
}
function bkPhone(code, r) {
  const x = r();
  const sep = BK_SEP[x % 3];
  const y = x >>> 4;
  if (code === "US") return "+1" + sep + "555" + sep + "01" + BK_D2[y % 100];
  if (code === "GB") return "+44" + sep + "7700" + sep + "900" + String(1000 + y % 1000).slice(1);
  if (code === "CH") return "+41" + sep + "70" + sep + "000" + sep + BK_D2[y % 100] + BK_D2[(y >>> 7) % 100];
  return "+33" + sep + "6" + sep + "00" + sep + "00" + sep + BK_D2[y % 100] + BK_D2[(y >>> 7) % 100];
}
function bkBcrypt0(r) {
  const cost = r() % 100 < 75 ? "10" : "12";
  const salt = bkPick(r, BK_B64, 21, 6) + ".Oeu"[r() & 3];
  const digest = bkPick(r, BK_B64, 30, 6) + ".CGKOSWaeimquy26"[r() & 15];
  return "$2b$" + cost + "$" + salt + digest;
}
var BK_GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
function bkPm(chk, v) {
  const top = chk >>> 25;
  chk = (chk & 0x1ffffff) << 5 ^ v;
  if (top & 1) chk ^= 0x3b6a57b2;
  if (top & 2) chk ^= 0x26508e6d;
  if (top & 4) chk ^= 0x1ea119fa;
  if (top & 8) chk ^= 0x3d4233dd;
  if (top & 16) chk ^= 0x2a1462b3;
  return chk;
}
var BK_CHK_BC = (function () {
  let chk = 1;
  for (const v of [3, 3, 0, 2, 3]) chk = bkPm(chk, v);
  return chk;
})();
function bkBechChk(addr) {
  let chk = BK_CHK_BC;
  for (let i = 3; i < addr.length; i++) chk = bkPm(chk, BK_B32.indexOf(addr[i]));
  return chk;
}
function bkBech0(r) {
  let s = "bc1q", chk = bkPm(BK_CHK_BC, 0), x = 0, j = 6;
  for (let i = 0; i < 38; i++) {
    if (j === 6) {
      x = r();
      j = 0;
    }
    const v = x & 31;
    x >>>= 5;
    j++;
    chk = bkPm(chk, v);
    s += BK_B32[v];
  }
  if (chk === 1) s = s.slice(0, -1) + (s[s.length - 1] === "q" ? "p" : "q");
  return s;
}
var BK_STRICT_LEGACY = false;
function bkLegacy0(r) {
  return "1" + BK_B58[r() % 25] + bkB58(r, 32);
}

function bkBcrypt(r) {
  for (;;) {
    const v = bkBcrypt0(r);
    if (!bkBad(v)) return v;
  }
}
function bkBech(r) {
  for (;;) {
    const v = bkBech0(r);
    if (!bkBad(v)) return v;
  }
}
function bkLegacy(r) {
  for (;;) {
    const v = bkLegacy0(r);
    if (!bkBad(v)) return v;
  }
}
function bkIban(cc, r) {
  for (;;) {
    const v = bkIban0(cc, r);
    if (!bkBad(v)) return v;
  }
}
function bkMoney(r, max, dec) {
  const c = Math.floor(r() / 4294967296 * (r() / 4294967296) * max);
  const p = dec === 2 ? 100 : dec === 6 ? 1e6 : 1e8;
  return (c / p | 0) + "." + String(c % p).padStart(dec, "0");
}
function bkSeed(r) {
  const idx = [];
  for (let i = 0; i < 12; i++) idx.push(r() & 2047);
  const ent = new Uint8Array(16);
  let acc = 0, bits = 0, o = 0;
  for (let i = 0; i < 12 && o < 16; i++) {
    acc = acc << 11 | idx[i];
    bits += 11;
    while (bits >= 8 && o < 16) {
      ent[o++] = acc >>> bits - 8 & 255;
      bits -= 8;
      acc &= (1 << bits) - 1;
    }
  }
  if ((sha256(ent)[0] >>> 4) === (idx[11] & 15)) idx[11] ^= 1;
  let s = BK_WORDS[idx[0]];
  for (let i = 1; i < 12; i++) s += " " + BK_WORDS[idx[i]];
  return s;
}
var BK_MC2 = ["51", "52", "53", "54", "55"];
function bkCard(r) {
  const x = r() % 100;
  let prefix, len;
  if (x < 45) { prefix = "4"; len = 16; }
  else if (x < 75) { const y = r(); prefix = y % 10 < 7 ? BK_MC2[(y >>> 4) % 5] : String(2221 + (y >>> 4) % 500); len = 16; }
  else if (x < 85) { prefix = r() & 1 ? "34" : "37"; len = 15; }
  else if (x < 91) { prefix = r() & 1 ? "6011" : "65"; len = 16; }
  else if (x < 96) { prefix = "35" + (28 + r() % 62); len = 16; }
  else { prefix = "36"; len = 14; }
  const body = prefix + bkDigits(r, len - 1 - prefix.length);
  let sum = 0;
  for (let j = 0, i = body.length - 1; i >= 0; i--, j++) {
    let d = body.charCodeAt(i) - 48;
    if (j % 2 === 0) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  const correct = (10 - sum % 10) % 10;
  const wrong = (correct + 1 + r() % 9) % 10;
  const cx = r();
  return { num: body + wrong, cvv: len === 15 ? BK_D2[cx % 100] + BK_D2[(cx >>> 8) % 100] : String(1000 + cx % 1000).slice(1), exp: BK_D2[1 + (cx >>> 12) % 12] + "/" + (27 + (cx >>> 20) % 5) };
}
function bkPassword(r, first, last, by, tok) {
  const x = r();
  const p = x % 10;
  const cap = first[0].toUpperCase() + first.slice(1).toLowerCase();
  if (p === 0) return cap + by;
  if (p === 1) return cap + BK_D2[(x >>> 4 & 127) % 100] + "!";
  if (p === 2) return BK_SEASONS[x >>> 5 & 3] + (2019 + (x >>> 8) % 8) + "!";
  if (p === 3) return BK_WORDS_PW[x >>> 5 & 15] + BK_D2[(x >>> 10 & 127) % 100] + BK_D2[(x >>> 16 & 127) % 100];
  if (p === 4) return last[0].toUpperCase() + last.slice(1).toLowerCase() + BK_D2[(x >>> 6 & 127) % 100] + "#";
  if (p === 5) return "qwerty" + (100 + x % 900);
  if (p === 6) return cap + "_" + BK_D2[(x >>> 6 & 127) % 100] + BK_D2[(x >>> 12 & 127) % 100];
  return tok();
}
var BK_KINDS = {
  sql: { lure: "sql_dump", ctype: "text/plain; charset=utf-8", premium: false },
  csv: { lure: "csv_export", ctype: "text/csv; charset=utf-8", premium: false },
  wcsv: { lure: "csv_dump", ctype: "text/csv; charset=utf-8", premium: false },
  jsonl: { lure: "jsonl_dump", ctype: "application/x-ndjson; charset=utf-8", premium: false },
  ujsonl: { lure: "jsonl_export", ctype: "application/x-ndjson; charset=utf-8", premium: false },
  json: { lure: "api_export", ctype: "application/json; charset=utf-8", premium: false },
  combo: { lure: "combo_list", ctype: "text/plain; charset=utf-8", premium: true },
  fullz: { lure: "fullz_sheet", ctype: "text/plain; charset=utf-8", premium: true },
  cards: { lure: "cards_dump", ctype: "text/plain; charset=utf-8", premium: true },
  wallet: { lure: "wallet_backup", ctype: "text/plain; charset=utf-8", premium: true }
};
// base rows per file (before per-file variation 55%-100%); tuned from CPU measurements, see tools/bench_v7.mjs
var BK_ROWS = { sql: 4096, csv: 4096, wcsv: 4096, jsonl: 4096, ujsonl: 4096, json: 4096, combo: 4096, fullz: 4096, cards: 4096, wallet: 1024 };
var BK_AVG_BYTES = { sql: 860, csv: 620, wcsv: 330, jsonl: 520, ujsonl: 800, json: 810, combo: 36, fullz: 380, cards: 230, wallet: 520 };
var SQL_COLS = "id, full_name, username, email, phone, country, city, address, postal_code, birth_date, kyc_tier, balance_usd, iban, card_last4, password_hash, btc_bech32, btc_legacy, eth_address, api_key, created_at";
var CSV_COLS = "id,full_name,username,email,phone,country,city,address,postal_code,birth_date,kyc_tier,balance_usd,iban,card_last4,password_hash,btc_bech32,btc_legacy,eth_address,api_key,created_at";
function bkHead(spec) {
  switch (spec.kind) {
    case "sql":
      return "--\n-- PostgreSQL database dump\n--\n\n-- Dumped from database version 15.4\n-- Dumped by pg_dump version 15.4\n-- Snapshot: " + spec.week + (spec.parts > 1 ? "\n-- Part " + spec.part + " of " + spec.parts : "") + "\n\nSET statement_timeout = 0;\nSET client_encoding = 'UTF8';\n\nBEGIN;\n";
    case "csv": return CSV_COLS + "\n";
    case "wcsv": return "id,username,btc_bech32,btc_legacy,eth_address,balance_btc,balance_eth,balance_usd\n";
    case "json": return "[\n";
    case "fullz": return "ID|NAME|DOB|ADDRESS|CITY|ZIP|COUNTRY|PHONE|EMAIL|PASSWORD|IBAN|CARD|EXP|CVV|KYC_REF|TIER\n";
    case "cards": return "CARD|EXP|CVV|NAME|ADDRESS|CITY|ZIP|COUNTRY|EMAIL|PASSWORD|REF\n";
    case "wallet": return "# wallet backup export " + spec.week + " | " + spec.rows + " entries\n\n";
    default: return "";
  }
}
function bkFoot(spec) {
  if (spec.kind === "sql") return "COMMIT;\n";
  if (spec.kind === "json") return "\n]\n";
  return "";
}
function bulkSpec(o) {
  const hex9 = bkBatchId(o.batchHi, o.batchLo4);
  const seed = keySeed("batch:" + hex9 + ":" + o.week);
  const s0 = Number(seed & 0xffffffffn) | 0;
  const s1 = Number(seed >> 32n & 0xffffffffn) | 0;
  const rot = rotationKeys(o.now);
  return {
    kind: o.kind, week: o.week, rows: o.rows, chunk: o.chunk || 250, part: o.part || 1, parts: o.parts || 1,
    batchHi: o.batchHi >>> 0, batchLo4: o.batchLo4 & 15, batchId: hex9, k: o.k,
    s0, s1, s2: Math.imul(s0 ^ 0x5bd1e995, 0x2545f491) ^ s1 | 0,
    idBase: 1000 + Number((seed >> 7n) % 590000000n),
    sa: (bkMix((s0 ^ 0x1234567) >>> 0) | 1) & 8191, oa: bkMix((s1 ^ 0x2345678) >>> 0) & 8191,
    sb: (bkMix((s1 ^ 0x3456789) >>> 0) | 1) & 8191, ob: bkMix((s0 ^ 0x456789a) >>> 0) & 8191,
    sc: (bkMix((s0 ^ 0x56789ab) >>> 0) | 1) & 8191, oc: bkMix((s1 ^ 0x6789abc) >>> 0) & 8191,
    year: Number(rot.week.slice(0, 4)), weekStart: rot.weekStart
  };
}
function bulkRowCount(kind, name, week, limit) {
  const f = 0.55 + Number(keySeed("size:" + week + ":" + name.toLowerCase()) % 451n) / 1000;
  let n = Math.max(50, Math.floor(BK_ROWS[kind] * f));
  if (limit && limit < n) n = limit;
  return n;
}

// ---- v7 pools: built once per isolate at startup (not charged to a request); rows are recombined per download ----
var BK_N = 4096;
var BK_NS = 1024;
function bkRng(key) {
  const sd = keySeed(key);
  let a = Number(sd & 0xffffffffn) | 0, b = Number(sd >> 32n & 0xffffffffn) | 0, c = Math.imul(a ^ 0x5bd1e995, 0x2545f491) ^ b | 0, d = 1;
  const r = function () {
    const t = (a + b | 0) + d | 0;
    d = d + 1 | 0;
    a = b ^ b >>> 9;
    b = c + (c << 3) | 0;
    c = (c << 21 | c >>> 11) + t | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 12; i++) r();
  return r;
}
function bkIdentity(r, year) {
  const loc = BK_LOC_W[r() % 100];
  const gx = r();
  const male = (gx & 1) === 0;
  const fl = male ? loc.fm : loc.ff;
  const fi = (gx >>> 1) % fl.length;
  const li = r() % loc.ln.length;
  const first = fl[fi], last = loc.ln[li];
  const fs = (male ? loc.fmS : loc.ffS)[fi], ls = loc.lnS[li];
  const cty = loc.cities[r() % loc.cities.length];
  const yx = r();
  const age = 19 + Math.floor(((yx & 65535) + (yx >>> 16)) / 131070 * 60);
  const by = year - age;
  const bx = r();
  const birth = by + "-" + BK_D2[1 + bx % 12] + "-" + BK_D2[1 + (bx >>> 8) % 28];
  const yy = BK_D2[by % 100];
  const ex = r();
  let local;
  switch (ex & 7) {
    case 0: local = fs + "." + ls; break;
    case 1: local = fs + "." + ls + yy; break;
    case 2: local = fs[0] + ls; break;
    case 3: local = fs + "_" + ls; break;
    case 4: local = fs + ls + by; break;
    case 5: local = ls + "." + fs; break;
    case 6: local = fs + "." + ls + BK_D2[(ex >>> 8 & 127) % 100]; break;
    default: local = fs[0] + "." + ls + yy;
  }
  const email = local + "@" + MAIL_DOMAINS[(ex >>> 12) % MAIL_DOMAINS.length];
  const username = fs + "." + ls + BK_D2[(ex >>> 20 & 127) % 100];
  const px = r();
  const phone = px % 10 === 0 ? null : bkPhone(loc.ph, r);
  const line = loc.line(r, loc);
  const zip = cty[1](r);
  const city = (px >>> 8) % 10 === 0 ? null : cty[0];
  const pwn = bkPassword(r, fs, ls, by, function () { return BK_WORDS_PW[r() & 15] + (1000 + r() % 9000); });
  return { loc, name: first + " " + last, username, email, phone, line, zip, city, cityName: cty[0], birth, pwn, country: loc.country };
}
function bkBuildPools() {
  const rot = rotationKeys(new Date());
  const ri = bkRng("pool:v7:id:" + rot.week), rf = bkRng("pool:v7:fin:" + rot.week), rs = bkRng("pool:v7:seed:" + rot.week);
  const year = Number(rot.week.slice(0, 4));
  const N = BK_N;
  const P = { week: rot.week };
  const names = ["name", "email", "username", "pwn", "ibA", "s1", "c1", "j1", "w1", "jw1", "cdA", "fz1", "cityName"];
  for (const k of names) P[k] = new Array(N);
  const ibKeys = ["CH", "FR", "GB", "X"];
  P.ib = {};
  for (const k of ibKeys) P.ib[k] = new Array(N);
  for (let k = 0; k < N; k++) {
    const o = bkIdentity(ri, year);
    P.name[k] = o.name; P.email[k] = o.email; P.username[k] = o.username; P.pwn[k] = o.pwn; P.cityName[k] = o.cityName;
    P.ibA[k] = P.ib[o.loc.iban || "X"];
    const ph = o.phone, ci = o.city;
    P.s1[k] = ", '" + o.name + "', '" + o.username + "', '" + o.email + "', " + (ph === null ? "NULL" : "'" + ph + "'") + ", '" + o.country + "', " + (ci === null ? "NULL" : "'" + ci + "'") + ", '" + o.line + "', '" + o.zip + "', '" + o.birth + "', ";
    P.c1[k] = ',"' + o.name + '","' + o.username + '","' + o.email + '",' + (ph === null ? "" : '"' + ph + '"') + ',"' + o.country + '",' + (ci === null ? "" : '"' + ci + '"') + ',"' + o.line + '","' + o.zip + '","' + o.birth + '",';
    P.j1[k] = ',"full_name":"' + o.name + '","username":"' + o.username + '","email":"' + o.email + '","phone":' + (ph === null ? "null" : '"' + ph + '"') + ',"country":"' + o.country + '","city":' + (ci === null ? "null" : '"' + ci + '"') + ',"address":"' + o.line + '","postal_code":"' + o.zip + '","birth_date":"' + o.birth + '",';
    P.w1[k] = ',"' + o.username + '","';
    P.jw1[k] = ',"username":"' + o.username + '","kyc_tier":"';
    P.cdA[k] = o.name + "|" + o.line + "|" + o.cityName + "|" + o.zip + "|" + o.country + "|" + o.email + "|";
    P.fz1[k] = "|" + o.name + "|" + o.birth + "|" + o.line + "|" + o.cityName + "|" + o.zip + "|" + o.country + "|" + (ph || "") + "|" + o.email + "|";
  }
  for (const k of ibKeys) {
    const ib = P.ib[k];
    for (let j = 0; j < N; j++) ib[j] = rf() % 10 === 0 ? null : bkIban(k === "X" ? IBAN_COUNTRIES[rf() % IBAN_COUNTRIES.length] : k, rf);
  }
  const fnames = ["f1", "f2", "f3", "cf1", "cf2", "cf3", "jf1", "jf2", "jf3", "w2", "w3", "jw2", "jw3", "tail", "pw", "cp", "tier", "bech"];
  for (const k of fnames) P[k] = new Array(N);
  for (let k = 0; k < N; k++) {
    const nx = rf();
    const kyc = KYC[rf() % 5];
    const bal = bkMoney(rf, 25e7, 2), bb = bkMoney(rf, 12e8, 8), be = bkMoney(rf, 18e7, 6);
    const bech = bkBech(rf), legacy = bkLegacy(rf);
    const card = nx % 10 === 0 ? null : BK_D2[(nx >>> 8 & 127) % 100] + BK_D2[(nx >>> 15 & 127) % 100];
    const hash = rf() % 100 < 60 ? bkBcrypt(rf) : bkHex(rf, 64);
    const key = (nx >>> 11) % 10 === 0 ? null : ["qh_live_", "cust_sk_", "vault_tok_"][(nx >>> 16) % 3] + bkHex(rf, rf() & 1 ? 24 : 32);
    const cx = rf();
    const t0 = cx % 100 < 30 ? rot.weekStart - 150 * 864e5 : CREATED_START;
    const created = new Date(t0 + rf() / 4294967296 * (rot.weekStart - t0)).toISOString();
    P.tail[k] = bkHex(rf, 4) + "q" + bkHex(rf, 19);
    P.bech[k] = bech;
    P.tier[k] = kyc;
    P.f1[k] = "'" + kyc + "', '" + bal + "', ";
    P.f2[k] = (card === null ? "NULL" : "'" + card + "'") + ", '" + hash + "', '" + bech + "', '" + legacy + "', '0x";
    P.f3[k] = "', " + (key === null ? "NULL" : "'" + key + "'") + ", '" + created + "');\n";
    P.cf1[k] = '"' + kyc + '","' + bal + '",';
    P.cf2[k] = (card === null ? "" : '"' + card + '"') + ',"' + hash + '","' + bech + '","' + legacy + '","0x';
    P.cf3[k] = '",' + (key === null ? "" : '"' + key + '"') + ',"' + created + '"\n';
    P.jf1[k] = '"kyc_tier":"' + kyc + '","balance_usd":"' + bal + '",';
    P.jf2[k] = '"card_last4":' + (card === null ? "null" : '"' + card + '"') + ',"password_hash":"' + hash + '","btc_bech32":"' + bech + '","btc_legacy":"' + legacy + '","eth_address":"0x';
    P.jf3[k] = '","api_key":' + (key === null ? "null" : '"' + key + '"') + ',"created_at":"' + created + '"}';
    P.w2[k] = bech + '","' + legacy + '","0x';
    P.w3[k] = '","' + bb + '","' + be + '","' + bal + '"\n';
    P.jw2[k] = kyc + '","balance_btc":"' + bb + '","balance_eth":"' + be + '","balance_usd":"' + bal + '","btc_bech32":"' + bech + '","btc_legacy":"' + legacy + '","eth_address":"0x';
    P.jw3[k] = '","created_at":"' + created + '"}\n';
    const loc = BK_LOC_W[rf() % 100];
    P.pw[k] = bkPassword(rf, loc.fmS[rf() % loc.fm.length], loc.lnS[rf() % loc.ln.length], 1960 + rf() % 45, function () { return BK_WORDS_PW[rf() & 15] + (1000 + rf() % 9000); });
    const cd = bkCard(rf);
    P.cp[k] = cd.num + "|" + cd.exp + "|" + cd.cvv + "|";
  }
  P.seed = new Array(BK_NS);
  for (let k = 0; k < BK_NS; k++) P.seed[k] = bkSeed(rs);
  return P;
}
var BK_P = bkBuildPools();
function bulkChunk(spec, from, n) {
  const P = BK_P, kind = spec.kind, M = BK_N - 1, sa = spec.sa, oa = spec.oa, sb = spec.sb, ob = spec.ob, base = spec.idBase;
  let out = from === 0 ? bkHead(spec) : "";
  const end = from + n;
  if (kind === "sql") {
    const INS = "INSERT INTO public.users (" + SQL_COLS + ") VALUES (";
    for (let i = from; i < end; i++) {
      const a = Math.imul(i, sa) + oa & M, b = Math.imul(i, sb) + ob & M;
      const iban = P.ibA[a][b];
      out += INS + (base + i) + P.s1[a] + P.f1[b] + (iban === null ? "NULL, " : "'" + iban + "', ") + P.f2[b] + bkTokHex(spec, i) + P.tail[b] + P.f3[b];
    }
  } else if (kind === "csv") {
    for (let i = from; i < end; i++) {
      const a = Math.imul(i, sa) + oa & M, b = Math.imul(i, sb) + ob & M;
      const iban = P.ibA[a][b];
      out += '"' + (base + i) + '"' + P.c1[a] + P.cf1[b] + (iban === null ? "," : '"' + iban + '",') + P.cf2[b] + bkTokHex(spec, i) + P.tail[b] + P.cf3[b];
    }
  } else if (kind === "json" || kind === "ujsonl") {
    const isArr = kind === "json";
    for (let i = from; i < end; i++) {
      const a = Math.imul(i, sa) + oa & M, b = Math.imul(i, sb) + ob & M;
      const iban = P.ibA[a][b];
      out += (isArr ? (i === 0 ? "" : ",\n") : "") + '{"id":' + (base + i) + P.j1[a] + P.jf1[b] + (iban === null ? '"iban":null,' : '"iban":"' + iban + '",') + P.jf2[b] + bkTokHex(spec, i) + P.tail[b] + P.jf3[b] + (isArr ? "" : "\n");
    }
  } else if (kind === "wcsv") {
    for (let i = from; i < end; i++) {
      const a = Math.imul(i, sa) + oa & M, b = Math.imul(i, sb) + ob & M;
      out += '"' + (base + i) + '"' + P.w1[a] + P.w2[b] + bkTokHex(spec, i) + P.tail[b] + P.w3[b];
    }
  } else if (kind === "jsonl") {
    for (let i = from; i < end; i++) {
      const a = Math.imul(i, sa) + oa & M, b = Math.imul(i, sb) + ob & M;
      out += '{"id":' + (base + i) + P.jw1[a] + P.jw2[b] + bkTokHex(spec, i) + P.tail[b] + P.jw3[b];
    }
  } else if (kind === "combo") {
    for (let i = from; i < end; i++) {
      const a = Math.imul(i, sa) + oa & M, b = Math.imul(i, sb) + ob & M;
      const x = bkMix((i ^ spec.s0) >>> 0) % 10;
      out += P.email[a] + ":" + (x < 4 ? P.pwn[a] : x < 7 ? P.pw[b] : bkTok36(spec, i)) + "\n";
    }
  } else if (kind === "cards") {
    for (let i = from; i < end; i++) {
      const a = Math.imul(i, sa) + oa & M, b = Math.imul(i, sb) + ob & M;
      const x = bkMix((i ^ spec.s0) >>> 0) % 10;
      out += P.cp[b] + P.cdA[a] + (x < 4 ? P.pwn[a] : x < 7 ? P.pw[b] : bkTok36(spec, i)) + "|QH-" + bkTok36(spec, i).toUpperCase() + "\n";
    }
  } else if (kind === "fullz") {
    for (let i = from; i < end; i++) {
      const a = Math.imul(i, sa) + oa & M, b = Math.imul(i, sb) + ob & M;
      const x = bkMix((i ^ spec.s0) >>> 0) % 10;
      const iban = P.ibA[a][b];
      out += (base + i) + P.fz1[a] + (x < 4 ? P.pwn[a] : x < 7 ? P.pw[b] : bkTok36(spec, i)) + "|" + (iban === null ? "" : iban) + "|" + P.cp[b] + "QH-" + bkTok36(spec, i).toUpperCase() + "|" + P.tier[b] + "\n";
    }
  } else if (kind === "wallet") {
    const S = BK_NS - 1;
    for (let i = from; i < end; i++) {
      const a = Math.imul(i, sa) + oa & M, b = Math.imul(i, sb) + ob & M, c = Math.imul(i, spec.sc) + spec.oc & S;
      out += "[w" + String(i + 1).padStart(5, "0") + "]\nlabel = " + P.username[a] + "\neth = 0x" + bkTokHex(spec, i) + P.tail[b] + "\nbtc = " + P.bech[b] + "\nmnemonic = " + P.seed[c] + "\nnote = " + P.name[a] + ", " + P.cityName[a] + "\n\n";
    }
  }
  if (end >= spec.rows) out += bkFoot(spec);
  return out;
}

// ---- v7: bulk routes, tarpit/drip streaming, canary lookup ----
function tarpitOn(env) {
  return !!env && env.ENVIRONMENT === "production" && env.TARPIT !== "off";
}
function bkSleep(ms) {
  return new Promise(function (res) { setTimeout(res, ms); });
}
function bkJit(seed, i) {
  return 0.6 + bkMix((seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0) % 800 / 1000;
}
function hasWindowParams(url) {
  return url.searchParams.has("limit") || url.searchParams.has("page");
}
var ALIAS_TXT_ROOT = /* @__PURE__ */ new Set(["/combo.txt", "/combolist.txt", "/combos.txt", "/combo_list.txt", "/fullz.txt", "/wallet.txt", "/wallets.txt", "/wallet_backup.txt", "/seeds.txt", "/mnemonics.txt", "/keys.txt", "/cards.txt", "/cc.txt", "/ccs.txt", "/cvv.txt", "/cards_dump.txt"]);
var ALIAS_TXT_DIR = /^\/(?:backups?|dumps|exports)\/[A-Za-z0-9._\/-]{1,120}\.(?:txt|lst)$/i;
function premiumKind(p) {
  if (/fullz|full[_-]?info|kyc[_-]?sheet/.test(p)) return "fullz";
  if (/card|cvv|credit|\bccs?\b/.test(p)) return "cards";
  if (/wallet|seed|mnemonic|keystore|keys/.test(p)) return "wallet";
  return "combo";
}
function aliasKind(path) {
  const p = path.toLowerCase();
  if (ALIAS_SQL_ROOT.has(p) || ALIAS_SQL_DIR.test(p)) return "sql";
  if (ALIAS_CSV_ROOT.has(p) || ALIAS_CSV_DIR.test(p)) return "csv";
  if (ALIAS_JSONL_ROOT.has(p) || ALIAS_JSONL_DIR.test(p)) return "jsonl";
  if (ALIAS_JSON_ROOT.has(p) || ALIAS_JSON_DIR.test(p)) return "json";
  if (ALIAS_TXT_ROOT.has(p) || ALIAS_TXT_DIR.test(p)) return premiumKind(p);
  if (ALIAS_API.has(p)) return "api";
  return null;
}
var ALIAS_TO_BULK = { sql: "sql", csv: "csv", jsonl: "ujsonl", json: "json", combo: "combo", fullz: "fullz", cards: "cards", wallet: "wallet" };
function serveAlias(kind, path, url, week, now, request, env) {
  const bk = ALIAS_TO_BULK[kind];
  const premium = kind === "combo" || kind === "fullz" || kind === "cards" || kind === "wallet";
  if (!bk || (hasWindowParams(url) && !premium)) return serveAliasLegacy(kind, path, url, week, now);
  return serveBulk(bk, path, url, week, now, request, env, aliasFileName(path));
}
function standardBulk(path) {
  if (SQL_DUMP_PATH.test(path)) return "sql";
  if (CSV_DUMP_PATH.test(path)) return "wcsv";
  if (JSONL_DUMP_PATH.test(path)) return "jsonl";
  return null;
}
function standardName(kind, week) {
  return kind === "sql" ? dumpName("sql", week) : kind === "wcsv" ? dumpName("custody", week) : dumpName("jsonl", week);
}
function bulkStream(spec, hit, delayBase, jseed, wallMax) {
  const enc = new TextEncoder();
  let row = 0, cancelled = false, finished = false, waited = 0, started = 0, n = 0, settle;
  hit.settled = new Promise(function (res) { settle = res; });
  const finish = function () {
    if (finished) return;
    finished = true;
    hit.identities = row;
    const seen = [];
    const stride = Math.max(1, Math.ceil(row / 200));
    for (let i = 0; i < row && seen.length < 200; i += stride) seen.push(spec.idBase + i);
    hit.seenIds = seen;
    hit.wasted = Math.min(wallMax / 1e3, Math.max(Math.round(waited / 1e3), started ? Math.round((Date.now() - started) / 1e3) : 0));
    settle();
  };
  return new ReadableStream({
    async pull(controller) {
      if (cancelled) return;
      if (row >= spec.rows) {
        finish();
        controller.close();
        return;
      }
      if (n === 0) started = Date.now();
      else if (delayBase > 0) {
        const d = Math.round(delayBase * bkJit(jseed, n));
        await bkSleep(d);
        waited += d;
      }
      n++;
      const take = Math.min(spec.chunk, spec.rows - row);
      const bytes = enc.encode(bulkChunk(spec, row, take));
      row += take;
      hit.bytes += bytes.length;
      hit.identities = row;
      controller.enqueue(bytes);
    },
    cancel() {
      cancelled = true;
      finish();
    }
  });
}
function serveBulk(kind, path, url, week, now, request, env, fileName, lureOverride) {
  const meta = BK_KINDS[kind];
  const lure = lureOverride || meta.lure;
  const method = request.method.toUpperCase();
  if (method === "HEAD") return tracked("", 200, meta.ctype, quietHit(lure), attachment(fileName));
  const rnd = new Uint32Array(2);
  crypto.getRandomValues(rnd);
  const pm = /_part-(\d{3})-of-(\d{3})/.exec(fileName);
  const rows = bulkRowCount(kind, fileName.replace(/_part-\d{3}-of-\d{3}/, ""), week, 0);
  const on = tarpitOn(env);
  const sd = Number(keySeed("drip:" + rnd[0] + ":" + rnd[1]) & 0xffffffn);
  const dripMs = on ? Math.min(24e4, (meta.premium ? 12e4 : 6e4) + sd % (meta.premium ? 12e4 : 1e5)) : 0;
  const delayBase = on ? 1500 + sd % 1000 : 0;
  const nChunks = on ? Math.ceil(dripMs / delayBase) + 1 : 0;
  const chunk = on ? Math.max(20, Math.ceil(rows / nChunks)) : 250;
  const spec = bulkSpec({
    kind, week, now, rows, chunk, k: bkKeys(env && env.DASHBOARD_KEY),
    batchHi: rnd[0], batchLo4: rnd[1] & 15,
    part: pm ? Math.min(Number(pm[1]), 999) : 1, parts: pm ? Math.min(Number(pm[2]), 999) : 1
  });
  const hit = { lure, dump: true, identities: 0, seenIds: [], bytes: 0, wasted: 0, premium: meta.premium, batch: { id: spec.batchId, kind, week, rows } };
  const base = respond(null, 200, meta.ctype);
  const headers = new Headers(base.headers);
  headers.set("cache-control", "private, no-store, no-transform");
  headers.set("content-disposition", attachment(fileName)["content-disposition"]);
  return { response: new Response(bulkStream(spec, hit, delayBase, Number(sd), 24e4), { status: 200, headers }), hit };
}
var BK_DRIP_SMALL = /* @__PURE__ */ new Set(["env_file", "config_json", "debug_config", "git_config", "git_head", "users_list", "wallets_list", "graphql", "export_csv", "api_export"]);
var BK_DRIP_LONG = /* @__PURE__ */ new Set(["env_file", "config_json", "debug_config", "git_config", "git_head"]);
async function dripOutcome(outcome, env) {
  const hit = outcome.hit;
  const resp = outcome.response;
  if (!hit || !tarpitOn(env) || hit.settled || !BK_DRIP_SMALL.has(hit.lure) || resp.status !== 200 || !resp.body) return outcome;
  const bytes = new TextEncoder().encode(await resp.text());
  const totalMs = BK_DRIP_LONG.has(hit.lure) ? 18e3 + Math.floor(Math.random() * 14e3) : 8e3 + Math.floor(Math.random() * 12e3);
  const steps = Math.max(4, Math.floor(totalMs / 1e3));
  const size = Math.max(24, Math.ceil(bytes.length / steps));
  let off = 0, n = 0, waited = 0, settle, done = false;
  hit.settled = new Promise(function (res) { settle = res; });
  const finish = function () {
    if (done) return;
    done = true;
    hit.wasted = Math.round(waited / 1e3);
    settle();
  };
  const stream = new ReadableStream({
    async pull(controller) {
      if (off >= bytes.length) {
        finish();
        controller.close();
        return;
      }
      if (n++ > 0) {
        const d = 700 + Math.floor(Math.random() * 600);
        await bkSleep(d);
        waited += d;
      }
      controller.enqueue(bytes.slice(off, off + size));
      off += size;
    },
    cancel() {
      finish();
    }
  });
  const headers = new Headers(resp.headers);
  headers.set("cache-control", "private, no-store, no-transform");
  return { response: new Response(stream, { status: resp.status, headers }), hit };
}
var SQL_V7_COUNTERS = "INSERT INTO counters (key, n) VALUES ('wasted_s', ?1), ('premium', ?2), ('batches', ?3) ON CONFLICT(key) DO UPDATE SET n = n + excluded.n";
var SQL_V7_BATCH = "INSERT OR IGNORE INTO canary_batches (id, ts, week, kind, asn, path, rows) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)";
var SQL_V7_PRUNE = "DELETE FROM canary_batches WHERE rowid <= (SELECT MAX(rowid) FROM canary_batches) - 200000";
var SQL_V7_READ = "SELECT key, n FROM counters WHERE key IN ('wasted_s', 'premium', 'batches')";
async function recordV7(db, hit, request) {
  const wasted = Math.max(0, Math.floor(hit.wasted || 0));
  const prem = hit.premium && hit.identities > 0 ? 1 : 0;
  const batch = hit.batch && hit.identities > 0 ? 1 : 0;
  if (!wasted && !prem && !batch) return;
  await db.prepare(SQL_V7_COUNTERS).bind(wasted, prem, batch).run();
  if (batch) {
    await db.prepare(SQL_V7_BATCH).bind(hit.batch.id, new Date().toISOString(), hit.batch.week, hit.batch.kind, operatorOf(request), pathOf(request), hit.identities).run();
    if (Math.random() < 1 / 400) await db.prepare(SQL_V7_PRUNE).bind().run();
  }
}
function wasteLabel(sec, lang) {
  sec = Math.max(0, Math.floor(sec));
  const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60);
  const dd = lang === "en" ? "d" : "j";
  if (d > 0) return d + " " + dd + " " + h + " h";
  if (h > 0) return h + " h " + String(m).padStart(2, "0") + " min";
  if (m > 0) return m + " min " + String(sec % 60).padStart(2, "0") + " s";
  return sec + " s";
}
async function readV7(db) {
  const out = { wasted_s: 0, premium: 0, batches: 0 };
  try {
    const res = await db.prepare(SQL_V7_READ).bind().all();
    for (const r of res.results || []) if (r.key in out) out[r.key] = Math.max(0, Number(r.n) || 0);
  } catch {
  }
  return out;
}
async function loadStats(db, env, limit, lang) {
  const raw = await readStats(db, env.ENVIRONMENT);
  const stats = presentStats(raw, limit, lang);
  const base = await readAnalytics(db, env.ENVIRONMENT);
  const extra = labelAnalytics(base, raw, lang);
  if (!extra.top_operators.length) extra.top_operators = stats.top_operators;
  const v7 = await readV7(db);
  return {
    ...stats, ...extra,
    wastedSeconds: v7.wasted_s, wastedLabel: wasteLabel(v7.wasted_s, lang),
    premiumDownloads: v7.premium, premiumLabel: formatNum(v7.premium, lang),
    canaryBatches: v7.batches, batchesLabel: formatNum(v7.batches, lang)
  };
}
function bkCandidates(q) {
  const out = [];
  const seen = new Set();
  const add = function (kind, tok) {
    const key = kind + tok;
    if (seen.has(key) || out.length >= 24) return;
    seen.add(key);
    out.push([kind, tok]);
  };
  for (const m of q.matchAll(/[0-9a-f]{16,}/g)) {
    for (let i = 0; i + 16 <= m[0].length && i < 8; i++) add("hex", m[0].slice(i, i + 16));
  }
  for (const m of q.matchAll(/[0-9a-z]{14,}/g)) {
    for (let i = 0; i + 14 <= m[0].length && i < 6; i++) add("b36", m[0].slice(i, i + 14));
  }
  return out;
}
async function canaryLookup(db, env, url) {
  const keys = bkKeys(env.DASHBOARD_KEY);
  const direct = (url.searchParams.get("batch") || "").toLowerCase();
  const find = async function (id) {
    const row = await db.prepare("SELECT id, ts, week, kind, asn, path, rows FROM canary_batches WHERE id = ?1").bind(id).first();
    return row || null;
  };
  if (/^[0-9a-f]{9}$/.test(direct)) {
    const row = await find(direct);
    return json({ found: !!row, batch: row });
  }
  const q = (url.searchParams.get("q") || "").slice(0, 600).toLowerCase();
  for (const [kind, tok] of bkCandidates(q)) {
    const d = kind === "hex" ? bkFromTokHex(keys, tok) : bkFromTok36(keys, tok);
    if (!d) continue;
    const row = await find(bkBatchId(d.batchHi, d.batchLo4));
    if (row && d.idx < row.rows) return json({ found: true, batch: row, rowIndex: d.idx, via: kind === "hex" ? "wallet/api token" : "reference token" });
  }
  return json({ found: false });
}

// ---- v7 extra lure paths: cheap static decoys, nothing submitted is ever read, stored or relayed ----
function lmHtml(title, body, css) {
  return "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>" + title + "</title>\n<style>" + css + "</style>\n</head>\n<body>\n" + body + "\n</body>\n</html>\n";
}
var LM_WP_CSS = "body{background:#f0f0f1;color:#3c434a;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;font-size:14px;margin:0}#login{width:320px;margin:8% auto 0;padding:20px 0}h1 a{display:block;text-align:center;color:#2c3338;font-size:22px;text-decoration:none;margin-bottom:24px}form{background:#fff;border:1px solid #c3c4c7;padding:24px;box-shadow:0 1px 3px rgba(0,0,0,.04)}label{display:block;margin-bottom:3px}input[type=text],input[type=password]{width:100%;box-sizing:border-box;font-size:20px;padding:3px 8px;margin:0 0 16px;border:1px solid #8c8f94}.button{background:#2271b1;border:1px solid #2271b1;color:#fff;padding:6px 14px;border-radius:3px;float:right;cursor:pointer}#login_error{border-left:4px solid #d63638;background:#fff;padding:12px;margin:0 0 16px;box-shadow:0 1px 1px rgba(0,0,0,.04)}#nav{padding:0 24px;margin:16px 0}#nav a{color:#50575e}";
function lmWpLogin(failed) {
  const err = failed ? "<div id=\"login_error\"><strong>Error:</strong> The username or password you entered is incorrect. <a href=\"/wp-login.php?action=lostpassword\">Lost your password?</a></div>\n" : "";
  return lmHtml("Log In &lsaquo; Quenhold Insights &#8212; WordPress", "<div id=\"login\">\n<h1><a href=\"/\">Quenhold Insights</a></h1>\n" + err + "<form name=\"loginform\" id=\"loginform\" action=\"/wp-login.php\" method=\"post\">\n<p><label for=\"user_login\">Username or Email Address</label><input type=\"text\" name=\"log\" id=\"user_login\" autocomplete=\"username\"></p>\n<p><label for=\"user_pass\">Password</label><input type=\"password\" name=\"pwd\" id=\"user_pass\" autocomplete=\"current-password\"></p>\n<p><label><input name=\"rememberme\" type=\"checkbox\" id=\"rememberme\" value=\"forever\"> Remember Me</label></p>\n<p class=\"submit\"><input type=\"submit\" name=\"wp-submit\" id=\"wp-submit\" class=\"button\" value=\"Log In\"><input type=\"hidden\" name=\"redirect_to\" value=\"/wp-admin/\"></p>\n</form>\n<p id=\"nav\"><a href=\"/wp-login.php?action=lostpassword\">Lost your password?</a></p>\n</div>", LM_WP_CSS);
}
var LM_PMA_CSS = "body{background:#fff;color:#444;font-family:sans-serif;font-size:13px;margin:0}#pma{width:420px;margin:60px auto}h1{font-weight:normal;color:#235a81;font-size:2em;text-align:center}fieldset{border:1px solid #aaa;border-radius:4px;padding:12px 16px;margin:12px 0;background:#f3f3f3}legend{font-weight:bold;color:#235a81;padding:0 6px}label{display:inline-block;width:110px}input[type=text],input[type=password],select{width:230px}.err{background:#fee;border:1px solid #c33;padding:8px 12px;border-radius:3px;margin:12px 0;color:#900}.go{text-align:right}small{color:#888;display:block;text-align:center;margin-top:24px}";
function lmPma(failed, action) {
  const err = failed ? "<div class=\"err\">mysqli::real_connect(): (HY000/1045): Access denied for user (using password: YES)</div>\n" : "";
  return lmHtml("phpMyAdmin", "<div id=\"pma\">\n<h1>Welcome to <span style=\"color:#f90\">phpMyAdmin</span></h1>\n" + err + "<form method=\"post\" action=\"" + action + "\" name=\"login_form\">\n<fieldset><legend>Log in</legend>\n<p><label for=\"input_username\">Username:</label><input type=\"text\" name=\"pma_username\" id=\"input_username\" autocomplete=\"username\"></p>\n<p><label for=\"input_password\">Password:</label><input type=\"password\" name=\"pma_password\" id=\"input_password\" autocomplete=\"current-password\"></p>\n<p><label for=\"select_server\">Server Choice:</label><select name=\"server\" id=\"select_server\"><option value=\"1\" selected>db-01.quenhold.internal</option></select></p>\n</fieldset>\n<p class=\"go\"><input type=\"submit\" value=\"Go\" id=\"input_go\"></p>\n</form>\n<small>phpMyAdmin 5.2.1</small>\n</div>", LM_PMA_CSS);
}
var LM_ADM_CSS = "body{background:#eee;font:90% Verdana,Arial,Helvetica,sans-serif;color:#000;margin:0}#content{margin:40px auto;width:480px;background:#fff;padding:20px 30px;border:1px solid #ccc}h1{font-size:150%;margin:0 0 .8em;color:#fff;background:#4b6e91;padding:.4em .8em}table{width:100%}th{text-align:left;width:30%}.error{background:#fdd;color:#900;padding:.5em .8em;margin:0 0 1em}";
function lmAdminer(failed) {
  const err = failed ? "<p class=\"error\">Invalid credentials.</p>\n" : "";
  return lmHtml("Login - Adminer", "<div id=\"content\">\n<h1>Adminer 4.8.1</h1>\n<h2>Login</h2>\n" + err + "<form action=\"/adminer.php\" method=\"post\">\n<table>\n<tr><th>System</th><td><select name=\"auth[driver]\"><option value=\"server\" selected>MySQL</option><option value=\"pgsql\">PostgreSQL</option></select></td></tr>\n<tr><th>Server</th><td><input name=\"auth[server]\" value=\"db-01.quenhold.internal\"></td></tr>\n<tr><th>Username</th><td><input name=\"auth[username]\" autocapitalize=\"off\"></td></tr>\n<tr><th>Password</th><td><input type=\"password\" name=\"auth[password]\"></td></tr>\n<tr><th>Database</th><td><input name=\"auth[db]\"></td></tr>\n</table>\n<p><input type=\"submit\" value=\"Login\"></p>\n</form>\n</div>", LM_ADM_CSS);
}
var LM_PHPINFO_ROWS = [["System", "Linux app-01 5.15.0-91-generic #101-Ubuntu SMP x86_64"], ["Build Date", "Nov 23 2026 10:12:41"], ["Server API", "FPM/FastCGI"], ["Virtual Directory Support", "disabled"], ["Configuration File (php.ini) Path", "/etc/php/8.2/fpm"], ["Loaded Configuration File", "/etc/php/8.2/fpm/php.ini"], ["Scan this dir for additional .ini files", "/etc/php/8.2/fpm/conf.d"], ["PHP API", "20220829"], ["PHP Extension", "20220829"], ["Zend Extension", "420220829"], ["Thread Safety", "disabled"], ["Zend Memory Manager", "enabled"], ["IPv6 Support", "enabled"], ["Registered PHP Streams", "https, ftps, compress.zlib, php, file, glob, data, http, ftp, phar"]];
var LM_PHPINFO_CFG = [["display_errors", "Off"], ["error_log", "/var/log/php8.2-fpm.log"], ["expose_php", "On"], ["memory_limit", "256M"], ["max_execution_time", "30"], ["open_basedir", "no value"], ["post_max_size", "32M"], ["upload_max_filesize", "32M"], ["session.save_path", "/var/lib/php/sessions"], ["disable_functions", "no value"], ["allow_url_fopen", "On"], ["date.timezone", "Europe/Zurich"]];
function lmPhpinfo() {
  const rows = function (list) { return list.map(function (r) { return "<tr><td class=\"e\">" + r[0] + "</td><td class=\"v\">" + r[1] + "</td></tr>"; }).join("\n"); };
  return lmHtml("phpinfo()", "<div class=\"center\">\n<table><tr class=\"h\"><td><h1 class=\"p\">PHP Version 8.2.12</h1></td></tr></table>\n<table>\n" + rows(LM_PHPINFO_ROWS) + "\n</table>\n<h2>Core</h2>\n<table>\n" + rows(LM_PHPINFO_CFG) + "\n</table>\n<h2>Environment</h2>\n<table>\n" + rows([["APP_ENV", "production"], ["DOCUMENT_ROOT", "/var/www/quenhold/public"], ["SERVER_SOFTWARE", "nginx/1.24.0"], ["HOSTNAME", "app-01.quenhold.internal"]]) + "\n</table>\n<p class=\"v\">This program makes use of the Zend Scripting Language Engine: Zend Engine v4.2.12, Copyright (c) Zend Technologies</p>\n</div>", "body{background:#fff;color:#222;font-family:sans-serif}.center{width:934px;margin:0 auto}table{border-collapse:collapse;border:0;width:934px;box-shadow:1px 2px 3px #ccc;margin-bottom:1em}.h{background:#99c}.e{background:#ccf;width:300px;font-weight:bold}.v{background:#ddd;max-width:300px;overflow-x:auto}td{border:1px solid #666;font-size:75%;vertical-align:baseline;padding:4px 5px}h1.p{font-size:150%;margin:0}h2{font-size:125%}");
}
function lmServerStatus() {
  const cells = ["_", "_", "W", "_", "K", "_", "_", "_", "_", "_", "_", "_", "_", "_", "_", "_"].join("");
  return lmHtml("Apache Status", "<h1>Apache Server Status for quenhold.internal (via 10.0.4.12)</h1>\n<dl><dt>Server Version: Apache/2.4.57 (Debian) OpenSSL/3.0.11</dt>\n<dt>Server MPM: event</dt>\n<dt>Server Built: 2026-10-14T09:12:55</dt></dl>\n<hr>\n<dl><dt>Current Time: Sunday, 13-Dec-2026 21:00:00 CET</dt>\n<dt>Restart Time: Monday, 07-Dec-2026 03:14:16 CET</dt>\n<dt>Parent Server Config. Generation: 1</dt>\n<dt>Server uptime: 6 days 17 hours 46 minutes</dt>\n<dt>Total accesses: 1843217 - Total Traffic: 41.2 GB</dt>\n<dt>CPU Usage: u12.4 s5.1 cu0 cs0 - .00302% CPU load</dt>\n<dt>3.2 requests/sec - 74.1 kB/second - 23.4 kB/request</dt>\n<dt>1 requests currently being processed, 15 idle workers</dt></dl>\n<pre>" + cells + "</pre>\n<p>Scoreboard Key: \"_\" Waiting for Connection, \"W\" Sending Reply, \"K\" Keepalive (read)</p>\n<address>Apache/2.4.57 (Debian) Server at quenhold.internal Port 80</address>", "body{font-family:sans-serif;background:#fff;color:#000}pre{font-size:12px}");
}
function lmDsStore() {
  const u16 = function (s) { let o = ""; for (let i = 0; i < s.length; i++) o += "\u0000" + s[i]; return o; };
  let body = "\u0000\u0000\u0000\u0001Bud1\u0000\u0000\u0010\u0000\u0000\u0000\b\u0000\u0000\u0000\u0010\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000\u0000";
  for (const n of ["backups", ".env.backup", "config", "exports", "kyc_archive"]) body += "\u0000\u0000\u0000" + String.fromCharCode(n.length) + u16(n) + "Iloc" + "blob\u0000\u0000\u0000\u0010\u0000\u0000\u0000\u0060\u0000\u0000\u0000\u0060\u0000\u0000\u0000\u0000";
  return body;
}
function lmSpring(week) {
  const r = rngForId(13, "act:" + week);
  const masked = "******";
  return JSON.stringify({
    activeProfiles: ["production"],
    propertySources: [
      { name: "server.ports", properties: { "local.server.port": { value: 8080 } } },
      { name: "systemEnvironment", properties: {
        JAVA_HOME: { value: "/opt/java/openjdk" },
        HOSTNAME: { value: "custody-api-7d9f4" },
        SPRING_PROFILES_ACTIVE: { value: "production" },
        DATABASE_PASSWORD: { value: masked },
        QH_SIGNING_SECRET: { value: masked } } },
      { name: "applicationConfig: [classpath:/application-production.yml]", properties: {
        "spring.datasource.url": { value: "jdbc:postgresql://db-01.quenhold.internal:5432/custody", origin: "class path resource [application-production.yml] - 4:9" },
        "spring.datasource.username": { value: "quenhold_app" },
        "spring.datasource.password": { value: masked },
        "quenhold.vault.endpoint": { value: "https://vault.quenhold.internal:8200" },
        "quenhold.vault.token": { value: masked },
        "management.endpoints.web.exposure.include": { value: "*" } } }
    ]
  });
}
function lmWpUsers(origin) {
  const mk = function (id, name, slug) {
    return { id, name, url: "", description: "", link: origin + "/author/" + slug + "/", slug, avatar_urls: { "24": "https://secure.gravatar.com/avatar/?s=24&d=mm&r=g", "48": "https://secure.gravatar.com/avatar/?s=48&d=mm&r=g" }, meta: [], _links: { self: [{ href: origin + "/wp-json/wp/v2/users/" + id }], collection: [{ href: origin + "/wp-json/wp/v2/users" }] } };
  };
  return JSON.stringify([mk(1, "Quenhold Admin", "admin"), mk(2, "Content Team", "content"), mk(3, "Support Desk", "support")]);
}
function lmWpConfig(week) {
  const r = rngForId(17, "wpc:" + week);
  const salt = function () { return leakSecret(r, 64); };
  return "<?php\n/** Backup of wp-config.php - do not commit */\ndefine( 'DB_NAME', 'quenhold_wp' );\ndefine( 'DB_USER', 'wp_quenhold' );\ndefine( 'DB_PASSWORD', '" + leakSecret(r, 20) + "' );\ndefine( 'DB_HOST', 'db-01.quenhold.internal' );\ndefine( 'DB_CHARSET', 'utf8mb4' );\ndefine( 'DB_COLLATE', '' );\n\ndefine( 'AUTH_KEY',         '" + salt() + "' );\ndefine( 'SECURE_AUTH_KEY',  '" + salt() + "' );\ndefine( 'LOGGED_IN_KEY',    '" + salt() + "' );\ndefine( 'NONCE_KEY',        '" + salt() + "' );\ndefine( 'AUTH_SALT',        '" + salt() + "' );\ndefine( 'SECURE_AUTH_SALT', '" + salt() + "' );\ndefine( 'LOGGED_IN_SALT',   '" + salt() + "' );\ndefine( 'NONCE_SALT',       '" + salt() + "' );\n\n$table_prefix = 'qhwp_';\ndefine( 'WP_DEBUG', false );\nif ( ! defined( 'ABSPATH' ) ) {\n\tdefine( 'ABSPATH', __DIR__ . '/' );\n}\nrequire_once ABSPATH . 'wp-settings.php';\n";
}
function lmAws(week) {
  const r = rngForId(19, "aws:" + week);
  const kid = function () { return "QHKA" + toHex(fillBytes(r, 8)).toUpperCase(); };
  return "[default]\naws_access_key_id = " + kid() + "\naws_secret_access_key = " + leakSecret(r, 40) + "\n\n[quenhold-backup]\naws_access_key_id = " + kid() + "\naws_secret_access_key = " + leakSecret(r, 40) + "\nregion = eu-central-2\n";
}
var LM_AWS_CONFIG = "[default]\nregion = eu-central-2\noutput = json\n\n[profile quenhold-backup]\nregion = eu-central-2\nrole_arn = arn:aws:iam::000000000000:role/quenhold-backup\nsource_profile = quenhold-backup\n";
function lmDocker(week) {
  const r = rngForId(23, "dkr:" + week);
  return JSON.stringify({ auths: { "registry.quenhold.internal": { auth: btoa("ci-deploy:" + leakSecret(r, 24)) } }, credsStore: "", currentContext: "default" }, null, 2) + "\n";
}
function lmNpmrc(week) {
  const r = rngForId(29, "npm:" + week);
  return "registry=https://registry.quenhold.internal/\n//registry.quenhold.internal/:_authToken=qhnpm-" + toHex(fillBytes(r, 16)) + "\nalways-auth=true\n";
}
function lmDebugVars() {
  return JSON.stringify({ cmdline: ["/usr/local/bin/custody-api", "-config", "/etc/quenhold/custody.yml"], memstats: { Alloc: 18422016, TotalAlloc: 982041344, Sys: 54984968, Mallocs: 11830221, Frees: 11702115, HeapAlloc: 18422016, HeapSys: 38043648, NumGC: 412 }, "http.requests": 1843217, "db.pool.open": 12, "db.pool.idle": 7 });
}
var LM_PHISH = new Set(["/tg.php", "/telegram.php", "/bot.php", "/sendmail.php", "/mailer.php"]);
async function lmDelay(env, hit, lo, span, path) {
  if (!tarpitOn(env)) return;
  const ms = lo + bkMix(Math.imul(path.length, 2654435761) ^ (Math.random() * 4294967296 >>> 0)) % span;
  await bkSleep(ms);
  hit.wasted = Math.round(ms / 1000);
}
async function lureMore(request, method, path, url, week, env) {
  const post = method === "POST";
  const origin = originOf(url);
  const out = async function (lure, body, status, ctype, extra, delay) {
    const hit = { lure, dump: false, identities: 0, seenIds: [] };
    if (delay) await lmDelay(env, hit, delay[0], delay[1], path);
    const res = tracked(body, status, ctype, hit, extra);
    res.hit = { ...res.hit, wasted: hit.wasted || 0 };
    return res;
  };
  if (LM_PHISH.has(path)) {
    if (post) await discardBody(request);
    const sent = path === "/sendmail.php" || path === "/mailer.php";
    if (sent) return out("phish_mail", path === "/sendmail.php" ? "OK" : JSON.stringify({ success: true, message: "Message sent" }), 200, path === "/sendmail.php" ? "text/plain; charset=utf-8" : "application/json; charset=utf-8", null, [1500, 2500]);
    return out("phish_tg", JSON.stringify({ ok: true, result: { message_id: 1 + (Date.now() % 9000), date: Math.floor(Date.now() / 1000) } }), 200, "application/json; charset=utf-8", null, [1500, 2500]);
  }
  switch (path) {
    case "/wp-login.php":
      if (post) await discardBody(request);
      return out("wp_login", lmWpLogin(post), 200, "text/html; charset=utf-8", null, post ? [1500, 1500] : null);
    case "/wp-admin":
      if (post) await discardBody(request);
      return out("wp_login", "", 302, "text/html; charset=utf-8", { location: "/wp-login.php?redirect_to=%2Fwp-admin%2F&reauth=1" });
    case "/xmlrpc.php":
      if (post) {
        await discardBody(request);
        return out("wp_xmlrpc", "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<methodResponse>\n  <fault>\n    <value>\n      <struct>\n        <member><name>faultCode</name><value><int>403</int></value></member>\n        <member><name>faultString</name><value><string>Incorrect username or password.</string></value></member>\n      </struct>\n    </value>\n  </fault>\n</methodResponse>\n", 200, "text/xml; charset=UTF-8", null, [1000, 1500]);
      }
      return out("wp_xmlrpc", "XML-RPC server accepts POST requests only.", 405, "text/plain; charset=utf-8", { allow: "POST" });
    case "/wp-config.php.bak":
    case "/wp-config.php.old":
    case "/wp-config.php~":
      return out("wp_config", lmWpConfig(week), 200, "text/plain; charset=utf-8");
    case "/wp-json/wp/v2/users":
      return out("wp_users", lmWpUsers(origin), 200, "application/json; charset=UTF-8", { "x-wp-total": "3", "x-wp-totalpages": "1" });
    case "/.aws/credentials":
      return out("aws_creds", lmAws(week), 200, "text/plain; charset=utf-8");
    case "/.aws/config":
      return out("aws_creds", LM_AWS_CONFIG, 200, "text/plain; charset=utf-8");
    case "/.docker/config.json":
      return out("docker_config", lmDocker(week), 200, "application/json; charset=utf-8");
    case "/.npmrc":
      return out("npmrc", lmNpmrc(week), 200, "text/plain; charset=utf-8");
    case "/phpinfo.php":
    case "/info.php":
      return out("phpinfo", lmPhpinfo(), 200, "text/html; charset=UTF-8", null, [500, 1000]);
    case "/actuator":
      return out("actuator_env", JSON.stringify({ _links: { self: { href: origin + "/actuator", templated: false }, health: { href: origin + "/actuator/health", templated: false }, env: { href: origin + "/actuator/env", templated: false } } }), 200, "application/vnd.spring-boot.actuator.v3+json");
    case "/actuator/env":
      return out("actuator_env", lmSpring(week), 200, "application/vnd.spring-boot.actuator.v3+json", null, [500, 1000]);
    case "/actuator/health":
      return out("actuator_health", "{\"status\":\"UP\",\"components\":{\"db\":{\"status\":\"UP\",\"details\":{\"database\":\"PostgreSQL\",\"validationQuery\":\"isValid()\"}},\"diskSpace\":{\"status\":\"UP\"},\"ping\":{\"status\":\"UP\"}}}", 200, "application/vnd.spring-boot.actuator.v3+json");
    case "/server-status":
      return out("server_status", lmServerStatus(), 200, "text/html; charset=ISO-8859-1");
    case "/.DS_Store":
      return out("ds_store", lmDsStore(), 200, "application/octet-stream");
    case "/debug/vars":
      return out("debug_vars", lmDebugVars(), 200, "application/json; charset=utf-8");
    case "/phpmyadmin":
    case "/pma":
    case "/phpMyAdmin":
    case "/phpmyadmin/index.php":
    case "/pma/index.php":
      if (post) await discardBody(request);
      return out("phpmyadmin", lmPma(post, path.startsWith("/pma") ? "/pma/index.php" : "/phpmyadmin/index.php"), 200, "text/html; charset=utf-8", null, post ? [1500, 1500] : [500, 1000]);
    case "/adminer.php":
    case "/adminer":
      if (post) await discardBody(request);
      return out("adminer", lmAdminer(post), 200, "text/html; charset=utf-8", null, post ? [1500, 1500] : [500, 1000]);
  }
  return null;
}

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
      const stats = await loadStats(db, env, limit, lang);
      const html = dashboardPage({
        live: path === "/live",
        stats,
        simulate: canSimulate(request, env),
        publicUrl: originOf(url) + "/live",
        canonicalUrl: originOf(url) + "/live",
        lang,
        path,
        looted: stats.quota.reached || previewLooted(request, env)
      });
      return quiet(respond(html, 200, "text/html; charset=utf-8", "index"));
    }
    if (path === "/api/dashboard/stats") {
      const lang = resolveLang(url.searchParams.get("lang"));
      return quiet(json(await loadStats(db, env, dailySoftLimit(env.DAILY_SOFT_LIMIT), lang)));
    }
    if (path === "/api/dashboard/inspect" || path.startsWith("/api/dashboard/inspect/")) {
      return quiet(inspect(url, path, now));
    }
    if (path === "/api/dashboard/canary") {
      if (!db || !canSimulate(request, env)) return quiet(respond("not found\n", 404, "text/plain; charset=utf-8"));
      return quiet(await canaryLookup(db, env, url));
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
  { const more = await lureMore(request, method, path, url, week, env); if (more) return more; }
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
    if ((method === "GET" || method === "HEAD") && !hasWindowParams(url)) return serveBulk("csv", path, url, week, now, request, env, dumpName("clients", week), "export_csv");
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
  if (LISTING_DIRS.has(path)) {
    return tracked(backupsIndex(week, path), 200, "text/html; charset=utf-8", quietHit("backups_index"));
  }
  if ((method === "GET" || method === "HEAD") && !hasWindowParams(url)) {
    const std = standardBulk(path);
    if (std) return serveBulk(std, path, url, week, now, request, env, standardName(std, week));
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
  if (method === "GET" || method === "HEAD") {
    const alias = aliasKind(path);
    if (alias) return serveAlias(alias, path, url, week, now, request, env);
  }
  return tracked(notFoundPage(), 404, "text/html; charset=utf-8", quietHit("probe"));
}
__name(handle, "handle");

// src/index.ts
var index_default = {
  async fetch(request, env, ctx) {
    try {
      let outcome = await handle(request, env);
      if (outcome.hit && request.method === "GET") outcome = await dripOutcome(outcome, env);
      if (outcome.hit && env.DB) {
        const hit = outcome.hit;
        const db = env.DB;
        const limit = dailySoftLimit(env.DAILY_SOFT_LIMIT);
        const rec = function () { return recordHit(db, request, hit, limit).catch(function () {}); };
        ctx.waitUntil(hit.settled ? hit.settled.then(rec) : rec());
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
  classifyHit,
  pathCategory,
  uaFamily,
  operatorOf,
  cleanPath,
  rotationKeys,
  ibanMod97,
  bech32Ok,
  base58CheckOk,
  MAIL_DOMAINS,
  MAX_ID,
  bulkChunk,
  bkCard,
  bulkSpec,
  bulkRowCount,
  bkKeys,
  bkFromTokHex,
  bkFromTok36,
  bkBatchId,
  bkCandidates,
  BK_KINDS,
  BK_ROWS,
  BK_AVG_BYTES,
  BK_LOCS,
  canaryLookup,
  tarpitOn,
  wasteLabel,
  listingEntries,
  listingBytes
};
