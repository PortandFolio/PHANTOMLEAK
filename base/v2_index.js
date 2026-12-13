var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/export.ts
function csv(value) {
  const s = String(value).replace(/"/g, '""').replace(/\r|\n/g, " ");
  return `"${s}"`;
}
__name(csv, "csv");
function q(value) {
  return `'${value.replace(/'/g, "''")}'`;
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
      [
        u.id,
        u.full_name,
        u.username,
        u.email,
        u.phone,
        u.country,
        u.city,
        u.kyc_tier,
        u.balance_usd,
        u.iban,
        u.card_last4,
        u.btc_bech32,
        u.btc_legacy,
        u.eth_address,
        u.password_hash,
        u.api_key,
        u.created_at
      ].map(csv).join(",")
    );
  }
  return `${lines.join("\n")}
`;
}
__name(usersCsv, "usersCsv");
function walletsCsv(users) {
  const lines = [["id", "username", "btc_bech32", "btc_legacy", "eth_address", "balance_btc", "balance_eth", "balance_usd"].join(",")];
  for (const u of users) {
    lines.push(
      [u.id, u.username, u.btc_bech32, u.btc_legacy, u.eth_address, u.balance_btc, u.balance_eth, u.balance_usd].map(csv).join(",")
    );
  }
  return `${lines.join("\n")}
`;
}
__name(walletsCsv, "walletsCsv");
function usersSql(users) {
  const lines = ["-- users dump", "BEGIN;"];
  for (const u of users) {
    lines.push(
      "INSERT INTO users (id, full_name, username, email, phone, country, city, kyc_tier, balance_usd, iban, card_last4, password_hash, btc_bech32, btc_legacy, eth_address, seed_phrase, created_at) VALUES (" + [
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
  return `${lines.join("\n")}
`;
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
function syntheticIban(bban) {
  let check = 98 - ibanMod97("ZZ00" + bban);
  if (check <= 0 || check > 98) check = 1;
  for (let i = 0; i < 4; i++) {
    check = check >= 98 ? 1 : check + 1;
    const iban = "ZZ" + String(check).padStart(2, "0") + bban;
    if (ibanMod97(iban) !== 1) return iban;
  }
  throw new Error("could not build an invalid IBAN");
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
function rngForId(id) {
  const seed = BigInt(id) * 0xd1b54a32d192ed03n ^ 0xa5a5a5a5a5a5a5a5n;
  let [s0, s1, s2, s3] = splitmix64(seed);
  if ((s0 | s1 | s2 | s3) === 0) s0 = 2654435769;
  return xoshiro128ss(s0, s1, s2, s3);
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
var EMAIL = /^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?@(?:[a-z0-9-]+\.)*quenhold-[a-z0-9-]+\.workers\.dev$/;
var BANNED_MAIL = /@(?:gmail|googlemail|outlook|hotmail|live|yahoo|ymail|icloud|me|mac|proton|protonmail|pm|aol|gmx|zoho|fastmail|hey)\./i;
var PHONE_BY_COUNTRY = {
  US: /^\+1-555-01\d{2}$/,
  GB: /^\+44-7700-900\d{3}$/,
  CH: /^\+41-21-555-\d{4}$/,
  FR: /^\+33-6-00-00-\d{4}$/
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
function enforceSafety(user) {
  if (!EMAIL.test(user.email) || BANNED_MAIL.test(user.email)) throw new Error("unsafe email");
  const phoneRe = PHONE_BY_COUNTRY[user.country_code];
  if (!phoneRe || !phoneRe.test(user.phone)) throw new Error("unsafe phone");
  if (!/^ZZ\d{2}SNTX(?:[A-Z]\d){7}$/.test(user.iban) || ibanMod97(user.iban) === 1) {
    throw new Error("unsafe iban");
  }
  if (!/^bc1q[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38}$/.test(user.btc_bech32) || bech32Ok(user.btc_bech32)) {
    throw new Error("unsafe bech32");
  }
  if (!/^1[1-9A-HJ-NP-Za-km-z]{20,40}$/.test(user.btc_legacy) || base58CheckOk(user.btc_legacy)) {
    throw new Error("unsafe legacy address");
  }
  if (!/^0x[0-9a-f]{20}q[0-9a-f]{19}$/.test(user.eth_address)) throw new Error("unsafe eth");
  if (/[0-9a-fA-F]{40}/.test(user.eth_address)) throw new Error("eth slice");
  if (!/^\$synthetic\$v1\$[a-z0-9]{32}$/.test(user.password_hash)) throw new Error("unsafe password hash");
  if (!/^vnt_live_[0-9a-f]{24}syn$/.test(user.api_key) || BANNED_KEY.test(user.api_key)) {
    throw new Error("unsafe api key");
  }
  if (!/^\d{4}$/.test(user.card_last4)) throw new Error("unsafe card");
  const words = user.seed_phrase.split(" ");
  if (words.length !== 12 || words.some((w) => w.length < 9 || !/^[a-z]+$/.test(w))) {
    throw new Error("unsafe seed");
  }
  const blob = [
    user.email,
    user.phone,
    user.iban,
    user.card_last4,
    user.btc_bech32,
    user.btc_legacy,
    user.eth_address,
    user.password_hash,
    user.api_key,
    user.seed_phrase,
    ...user.transactions.map((t) => t.ref)
  ].join("|");
  if (/\d{13,}/.test(blob)) throw new Error("digit run");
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
  "team.quenhold-capital.workers.dev"
];
var KYC = ["none", "basic", "verified", "enhanced", "institutional"];
var TX_TYPES = ["custody_deposit", "custody_withdrawal", "internal_transfer", "custody_fee"];
var TX_ASSETS = ["BTC", "ETH", "USDC"];
var CREATED_START = Date.UTC(2017, 0, 1);
var CREATED_END = Date.UTC(2026, 0, 1);
var LEDGER_NOW = Date.UTC(2026, 5, 1);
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
  if (code === "US") return `+1-555-01${pad(nextInt(rng, 100), 2)}`;
  if (code === "GB") return `+44-7700-900${pad(nextInt(rng, 1e3), 3)}`;
  if (code === "CH") return `+41-21-555-${pad(nextInt(rng, 1e4), 4)}`;
  return `+33-6-00-00-${pad(nextInt(rng, 1e4), 4)}`;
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
function generateIdentity(id) {
  if (!Number.isInteger(id) || id < MIN_ID || id > MAX_ID) {
    throw new RangeError("id out of range");
  }
  const rng = rngForId(id);
  const region = REGIONS[nextInt(rng, REGIONS.length)];
  const first = region.first[nextInt(rng, region.first.length)];
  const last = region.last[nextInt(rng, region.last.length)];
  const city = region.cities[nextInt(rng, region.cities.length)];
  const domain = MAIL_DOMAINS[nextInt(rng, MAIL_DOMAINS.length)];
  const suffix = pad(nextInt(rng, 100), 2);
  const username = `${slug(first)}.${slug(last)}${suffix}`;
  const kyc = KYC[nextInt(rng, KYC.length)];
  const btcBytes = fillBytes(rng, 20);
  const legacyBytes = fillBytes(rng, 20);
  const ethBytes = fillBytes(rng, 20);
  let bban = "SNTX";
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  for (let i = 0; i < 7; i++) {
    bban += letters[nextInt(rng, letters.length)];
    bban += String(nextInt(rng, 10));
  }
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let hashBody = "";
  for (let i = 0; i < 32; i++) hashBody += alphabet[nextInt(rng, alphabet.length)];
  const apiKey = `vnt_live_${toHex(fillBytes(rng, 12))}syn`;
  const createdMs = CREATED_START + uniformBelow(rng, CREATED_END - CREATED_START);
  const txCount = 3 + nextInt(rng, 4);
  const transactions = [];
  for (let i = 0; i < txCount; i++) {
    const asset = TX_ASSETS[nextInt(rng, TX_ASSETS.length)];
    const offset = uniformBelow(rng, Math.max(1, LEDGER_NOW - createdMs));
    const other = 1 + uniformBelow(rng, MAX_ID);
    transactions.push({
      ref: `syn-tx-${toHex(fillBytes(rng, 8))}`,
      at: new Date(createdMs + offset).toISOString(),
      type: TX_TYPES[nextInt(rng, TX_TYPES.length)],
      asset,
      amount: txAmount(asset, rng),
      counterparty: `acct-${other}`
    });
  }
  const user = {
    id,
    full_name: `${first} ${last}`,
    username,
    email: `${username}@${domain}`,
    phone: phoneFor(region.code, rng),
    country: region.country,
    country_code: region.code,
    city,
    kyc_tier: kyc,
    balance_usd: units(biasedInt(rng, 25e7), 2),
    balance_btc: units(biasedInt(rng, 12e8), 8),
    balance_eth: units(biasedInt(rng, 18e7), 6),
    btc_bech32: btcBech32(btcBytes, true),
    btc_legacy: base58Check(0, legacyBytes, true),
    eth_address: syntheticEth(ethBytes),
    iban: syntheticIban(bban),
    card_last4: pad(nextInt(rng, 1e4), 4),
    password_hash: `$synthetic$v1$${hashBody}`,
    api_key: apiKey,
    seed_phrase: pickWords(rng),
    created_at: new Date(createdMs).toISOString(),
    transactions
  };
  user.btc_bech32 = invalidateBech32(breakLongDigits(user.btc_bech32, "q"));
  user.btc_legacy = invalidateBase58(breakLongDigits(user.btc_legacy, "A"));
  user.eth_address = breakLongDigits(user.eth_address, "a");
  user.password_hash = breakLongDigits(user.password_hash, "a");
  user.api_key = breakLongDigits(user.api_key, "a");
  for (const tx of user.transactions) tx.ref = breakLongDigits(tx.ref, "a");
  enforceSafety(user);
  return user;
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
  description: "Tableau de bord public : attaques captur\xE9es, dumps fictifs, et identit\xE9s synth\xE9tiques sur 600 000 000.",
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
  lede: "600 000 000 d'identit\xE9s fictives, recalcul\xE9es \xE0 la vol\xE9e et servies \xE0 quiconque tente d'emporter une base. Aucune personne r\xE9elle. Aucun fonds r\xE9el. Les compteurs sont publics.",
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
  step1: "G\xE9n\xE9ration \xE0 la vol\xE9e. L'identit\xE9 n\xB0 42 est une fonction pure de 42. On ne stocke pas 600 millions de lignes : on les recalcule, toujours identiques.",
  step2: "0 CHF. Cloudflare Workers et D1, plans gratuits. Le Worker reste petit : TypeScript, un PRNG SplitMix64 / xoshiro128**, aucun paquet crypto lourd.",
  step3: "100 % synth\xE9tique. E-mails sur des sous-domaines fictifs sans MX (quenhold-\u2026.workers.dev). Jamais Gmail, Outlook ou un vrai domaine. T\xE9l\xE9phones dans des plages fictives. IBAN, adresses et empreintes sont faux par construction.",
  step4: "Aucun d\xE9g\xE2t collat\xE9ral. Leurres en lecture seule et born\xE9s. Mots de passe saisis jet\xE9s. Pas d'IP brute. Aucune soci\xE9t\xE9 r\xE9elle imit\xE9e.",
  copyPrompt: "Copier le prompt",
  promptCopied: "Prompt copi\xE9",
  simButton: "Simuler un bot",
  simNote: "R\xE9serv\xE9 au propri\xE9taire. Le lien public copi\xE9 ne contient pas la cl\xE9, et ce bouton n'est pas affich\xE9 aux visiteurs."
};
var EN = {
  title: "PhantomLeak \u2014 Public observatory",
  description: "Public dashboard: captured attacks, fake dumps, and synthetic identities out of 600,000,000.",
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
  lede: "600,000,000 fictional identities, recomputed on the fly and served to anyone trying to walk off with a database. No real person. No real funds. The counters are public.",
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
  step1: "Generated on the fly. Identity 42 is a pure function of 42. The 600 million rows are never stored: they are recomputed, always the same.",
  step2: "0 CHF. Cloudflare Workers and D1, free plans. The Worker stays small: TypeScript, a SplitMix64 / xoshiro128** PRNG, no heavy crypto package.",
  step3: "100% synthetic. Emails live on fictional no-MX subdomains (quenhold-\u2026.workers.dev). Never Gmail, Outlook, or a real domain. Phones stay in fictitious ranges. IBANs, addresses, and hashes are fake by construction.",
  step4: "No collateral damage. Read-only, size-capped lures. Typed passwords are discarded. No raw IPs. No real company is impersonated.",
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
var ENV_FILE = `APP_ENV=production
DATABASE_URL=postgres://quenhold_app:synthetic-placeholder@db.internal.example:5432/custody
REDIS_URL=redis://cache.internal.example:6379/0
VNT_API_KEY=vnt_live_syntheticexampleonly000000syn
WEBHOOK_SECRET=synthetic-placeholder-not-a-secret
S3_ENDPOINT=https://objects.example
S3_BUCKET=quenhold-archive
S3_ACCESS_KEY=vnt_live_archiveexample0000000000syn
`;
var GIT_CONFIG = `[core]
	repositoryformatversion = 0
[remote "origin"]
	url = https://git.example.com/quenhold/custody-core.git
	fetch = +refs/heads/*:refs/remotes/origin/*
[branch "main"]
	remote = origin
	merge = refs/heads/main
`;
var GIT_HEAD = "ref: refs/heads/main\n";
var CONFIG_OBJECT = {
  service: "quenhold-custody",
  environment: "production",
  database: {
    host: "db.internal.example",
    port: 5432,
    name: "custody",
    user: "quenhold_ro",
    password: "synthetic-placeholder-not-a-secret"
  },
  cache: {
    host: "cache.internal.example",
    port: 6379
  },
  features: {
    withdrawals: true,
    api: true
  }
};
function robotsTxt(origin) {
  return `User-agent: *
Allow: /

Disallow: /admin
Disallow: /api/v1/users
Disallow: /api/v1/wallets
Disallow: /api/v1/export
Disallow: /backups/
Disallow: /.env
Disallow: /debug/config

Sitemap: ${origin}/sitemap.xml
`;
}
__name(robotsTxt, "robotsTxt");
var SITEMAP_PATHS = [
  "/",
  "/login",
  "/admin",
  "/api/v1/users",
  "/api/v1/wallets",
  "/api/v1/export",
  "/backups/",
  "/backups/users_dump.sql",
  "/backups/wallets_export.csv",
  "/.env",
  "/config.json",
  "/debug/config",
  "/.git/config"
];
function sitemapXml(origin) {
  const urls = SITEMAP_PATHS.map(
    (path) => `  <url><loc>${origin}${path}</loc></url>`
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
__name(sitemapXml, "sitemapXml");

// src/prompt.ts
var PROMPT_FR = `Construis un pot de miel web 100 % gratuit pour Cloudflare Workers et Cloudflare D1 (plans gratuits uniquement), dans l'esprit des grands projets d'identit\xE9s synth\xE9tiques. Le but est d\xE9fensif et artistique : servir des centaines de millions de fausses fiches fintech/crypto, d\xE9terministes, pour que les bases vol\xE9es deviennent moins fiables. N'attaque personne. N'\xE9cris aucune vuln\xE9rabilit\xE9 r\xE9elle.

Marque
- Invente une marque fictive originale de conservation d'actifs num\xE9riques pour le site vitrine. V\xE9rifie qu'elle n'existe pas. N'imite aucune entreprise, aucun r\xE9gulateur, aucun produit r\xE9el.
- Le tableau de bord public a une autre marque. N'\xE9cris pas le nom du tableau de bord sur le site vitrine.
- Le site vitrine est en anglais. Le tableau de bord est en fran\xE7ais, sombre, public, en lecture seule, avec balises Open Graph et un bouton \xAB Partager / Copier le lien \xBB.
- Pied de page honn\xEAte : le site est une fiction, ne fournit pas de service financier, ne d\xE9tient aucun actif, et ne demande jamais de phrase mn\xE9monique, de cl\xE9 priv\xE9e ou de paiement.

Moteur
- TypeScript pur, Wrangler, Vitest. Aucune biblioth\xE8que crypto lourde.
- PRNG d\xE9terministe SplitMix64 puis xoshiro128**, amorc\xE9 par l'entier id.
- Les ids vont de 1 \xE0 600_000_000. L'id N produit toujours la m\xEAme fiche. Rien n'est stock\xE9 en masse : on recalcule.
- Chaque fiche : nom, identifiant, e-mail, t\xE9l\xE9phone, pays, ville, palier KYC, soldes, adresses de portefeuille, IBAN, 4 derniers chiffres de carte (jamais un PAN complet), empreinte de mot de passe, date, quelques mouvements.

S\xE9curit\xE9 non n\xE9gociable
- E-mails uniquement sur des sous-domaines fictifs sans MX que tu contr\xF4les (par exemple mail.quenhold-custody.workers.dev). Jamais Gmail, Outlook, Yahoo, Proton, ni un domaine qui d\xE9livre du courrier \xE0 une vraie personne. \xC9vite aussi example.com / .invalid : un bot les filtre en une ligne.
- T\xE9l\xE9phones uniquement dans ces plages fictives : +1-555-01xx, +44-7700-900xxx, +41-21-555-xxxx, +33-6-00-00-xxxx.
- Adresses Bitcoin : format plausible, somme de contr\xF4le invalide (bech32 et Base58Check). Les portefeuilles les refusent.
- Adresse Ethereum : apparence plausible pour un scraper, mais caract\xE8re non hexad\xE9cimal au milieu pour qu'aucun portefeuille ne l'accepte et qu'on ne puisse pas en extraire 40 hex. N'\xE9mets jamais de cl\xE9 priv\xE9e.
- IBAN : pays inexistant (ZZ) et cl\xE9 mod 97 fausse. Jamais un IBAN r\xE9parable vers une vraie banque.
- Phrase mn\xE9monique : 12 mots anglais d'au moins 9 lettres, donc hors liste BIP39, incapable de d\xE9river un portefeuille.
- Empreinte : pr\xE9fixe d'algorithme inexistant, par exemple $synthetic$v1$. Ne hache jamais un vrai mot de passe.
- Cl\xE9s d'API : pr\xE9fixe fictif. Jamais AKIA, sk_live_, ghp_, xox, AIza, ni bloc PEM.
- Les leurres sont en lecture seule, taille born\xE9e (dizaines ou au plus 200 lignes). Pas de shell, pas de proxy, pas de SSRF, pas de t\xE9l\xE9chargement de fichier r\xE9el.
- Le faux formulaire de connexion journalise seulement qu'une tentative a eu lieu. Il jette le corps de la requ\xEAte. Il ne stocke ni le mot de passe, ni l'identifiant saisi. La r\xE9ponse ne les r\xE9p\xE8te pas.
- Pas d'adresse IP brute, ni en base, ni sur le tableau de bord public. Pays via request.cf, repli propre en local. User-Agent r\xE9duit \xE0 une famille (curl, sqlmap, Chrome\u2026).

Leurres
- Page d'accueil cr\xE9dible.
- robots.txt et sitemap.xml qui mentionnent /admin, /api/v1/users, /api/v1/wallets, /backups/, /.env, /debug/config.
- /api/v1/users et /api/v1/wallets pagin\xE9s sur les 600_000_000 fiches, plus la fiche par id.
- /api/v1/export?format=csv&limit=200, plafond dur.
- /.env, /config.json, /.git/config, /debug/config : secrets factices, h\xF4tes en .example.
- /backups/users_dump.sql et /backups/wallets_export.csv : lots born\xE9s.
- /admin, /login, /wp-login.php, /phpmyadmin, /graphql : formulaires ou JSON factices, toujours un refus d'acc\xE8s.

Tableau de bord public (/dashboard et /live)
- Aucun mot de passe pour le consulter.
- Compteurs : attaques / requ\xEAtes captur\xE9es ; dumps SQL, CSV, exports et collectes d'API ; identit\xE9s fictives distribu\xE9es sur 600_000_000 ; volume estim\xE9 (o, Ko, Mo, Go).
- R\xE9partition par pays en SVG l\xE9ger, leurres les plus vis\xE9s, familles de User-Agent, fil d'activit\xE9 anonymis\xE9.
- Widget \xAB Inspecter une identit\xE9 fictive \xBB (id de 1 \xE0 600_000_000) qui ne compte pas comme une attaque.
- Section \xAB Rejoindre le mouvement \u2014 Cr\xE9er le v\xF4tre gratuitement \xBB : la m\xE9thode en langage clair, puis ce prompt avec bascule FR/EN et bouton \xAB Copier le prompt \xBB.
- Un bouton de test \xAB Simuler un bot \xBB seulement si DASHBOARD_KEY correspond, ou sur localhost quand la cl\xE9 n'est pas d\xE9finie. Les visiteurs publics ne peuvent pas gonfler les compteurs.
- T\xE9l\xE9m\xE9trie agr\xE9g\xE9e dans D1 via ctx.waitUntil. Compteurs SQL atomiques, pas une ligne par fiche.

Livrables
- wrangler.toml, migration D1, README en fran\xE7ais (npm install, migration locale, npm run dev, wrangler login, wrangler d1 create, wrangler deploy).
- Tests Vitest : d\xE9terminisme sur la plage 1..600_000_000, invariants de s\xE9curit\xE9, leurres, t\xE9l\xE9m\xE9trie sans IP ni mot de passe.
- D\xE9ploie uniquement sur le plan gratuit. N'ajoute aucun service payant.`;
var PROMPT_EN = `Build a 100% free honeypot web app for Cloudflare Workers and Cloudflare D1 (free tiers only), in the spirit of large synthetic-identity art projects. The goal is defensive and artistic: serve hundreds of millions of deterministic fake fintech/crypto profiles so stolen databases become less trustworthy. Do not attack anyone. Do not ship a real vulnerability.

Brand
- Invent an original fictional digital-asset custody brand for the lure site. Check that it is not a real company. Do not impersonate any company, regulator, or product.
- The public dashboard uses a different brand. Do not put the dashboard brand on the lure site.
- The lure site is in English. The dashboard is in French, dark, public, and read-only, with Open Graph tags and a "Share / copy link" button.
- Honest footer: the site is fiction, provides no financial service, holds no assets, and will never ask for a seed phrase, a private key, or a payment.

Engine
- Pure TypeScript, Wrangler, Vitest. No heavy crypto packages.
- Deterministic PRNG: SplitMix64 into xoshiro128**, seeded by the integer id.
- Ids run from 1 to 600_000_000. Id N always regenerates the same profile. Do not store the corpus.
- Each profile: name, username, email, phone, country, city, KYC tier, balances, wallet addresses, IBAN, card last4 (never a full PAN), password hash, created date, a few transactions.

Non-negotiable safety
- Emails only on fictional no-MX subdomains you control (for example mail.quenhold-custody.workers.dev). Never Gmail, Outlook, Yahoo, Proton, or any domain that can deliver mail to a real person. Also avoid example.com / .invalid: a bot filters those with one line.
- Phones only in these fictitious ranges: +1-555-01xx, +44-7700-900xxx, +41-21-555-xxxx, +33-6-00-00-xxxx.
- Bitcoin addresses: plausible text, invalid checksum (bech32 and Base58Check), so wallets reject them.
- Ethereum address: plausible to a loose scraper, but a non-hex character in the middle so no wallet accepts it and no 40-hex slice can be cut out. Never emit a private key.
- IBAN: non-existent country (ZZ) and a wrong mod-97 check. Never an IBAN that can be repaired into a real bank account.
- Seed phrase: 12 English words of at least 9 letters, so they are outside BIP39 and cannot derive a wallet.
- Password hash: a prefix for an algorithm that does not exist, such as $synthetic$v1$. Never hash a real password.
- API keys: a fictional prefix. Never AKIA, sk_live_, ghp_, xox, AIza, or a PEM block.
- Traps are read-only and size-capped (tens of rows, or 200 at most). No shell, no proxy, no SSRF, no real file disclosure.
- The fake login logs only that an attempt happened. Discard the body. Do not store the submitted password or username. Do not echo them.
- No raw IP in the database or on the public dashboard. Country comes from request.cf, with a clean local fallback. Store only a User-Agent family (curl, sqlmap, Chrome\u2026).

Traps
- A credible landing page.
- robots.txt and sitemap.xml mentioning /admin, /api/v1/users, /api/v1/wallets, /backups/, /.env, /debug/config.
- Paginated /api/v1/users and /api/v1/wallets across all 600_000_000 profiles, plus fetch-by-id.
- /api/v1/export?format=csv&limit=200 with a hard cap.
- /.env, /config.json, /.git/config, /debug/config: fake secrets, hosts under .example.
- /backups/users_dump.sql and /backups/wallets_export.csv: bounded batches.
- /admin, /login, /wp-login.php, /phpmyadmin, /graphql: fake forms or JSON, always denying access.

Public dashboard (/dashboard and /live)
- No password required to view it.
- Counters: captured attacks / requests; SQL dumps, CSV exports, and API bulk scrapes; fake identities dispensed out of 600_000_000; estimated volume (bytes, KB, MB, GB).
- Country breakdown as a small SVG, top lures, User-Agent families, anonymized activity feed.
- An "inspect a fake identity" widget (any id from 1 to 600_000_000) that does not count as an attack.
- A "join the movement \u2014 build your own for free" section: the method in plain language, then this prompt with an FR/EN toggle and a copy button.
- A "simulate a bot" test control only when DASHBOARD_KEY matches, or on localhost when the key is unset. Public visitors must not be able to inflate the counters.
- Aggregate telemetry in D1 via ctx.waitUntil. Atomic SQL counters, not one row per identity.

Deliverables
- wrangler.toml, a D1 migration, and a French README (npm install, local migration, npm run dev, wrangler login, wrangler d1 create, wrangler deploy).
- Vitest tests: determinism across 1..600_000_000, the safety invariants, the traps, and telemetry that stores neither IPs nor passwords.
- Deploy on the free tier only. Add no paid service.`;

// src/pages.ts
var LURE_ICON = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="3" fill="#1c1915"/><text x="16" y="22" text-anchor="middle" font-size="16" fill="#f3efe6" font-family="Georgia">Q</text></svg>`
);
var DASH_ICON = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#10110e"/><rect x="5" y="5" width="22" height="22" fill="none" stroke="#e2ff57" stroke-width="2"/><text x="16" y="22" text-anchor="middle" font-size="14" fill="#e2ff57" font-family="ui-monospace,monospace">P</text></svg>`
);
var LURE_CSS = `
:root { --paper:#f3efe6; --ink:#1c1915; --soft:#5c564c; --line:#d5cec2; --seal:#7c2f2c; }
* { box-sizing:border-box; }
html { background:var(--paper); color:var(--ink); }
body { margin:0; font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif; line-height:1.45; }
a { color:inherit; }
:focus-visible { outline:2px solid var(--seal); outline-offset:3px; }
.skip { position:absolute; left:-999px; }
.skip:focus { left:12px; top:12px; background:var(--ink); color:var(--paper); padding:8px 12px; z-index:2; }
.nav, .foot { display:flex; justify-content:space-between; align-items:center; gap:18px; padding:22px 7vw; }
.nav { border-bottom:1px solid var(--line); }
.wordmark { letter-spacing:.28em; text-transform:uppercase; text-decoration:none; font-size:13px; }
.nav nav { display:flex; gap:22px; font-family:"Avenir Next","Segoe UI",sans-serif; font-size:13px; letter-spacing:.06em; text-transform:uppercase; }
.nav a { text-decoration:none; }
.hero { padding:9vh 7vw 7vh; max-width:1120px; }
.eyebrow { font-family:"Avenir Next","Segoe UI",sans-serif; letter-spacing:.18em; text-transform:uppercase; font-size:12px; color:var(--seal); margin:0 0 18px; }
h1 { font-weight:500; font-size:clamp(3rem,7vw,6rem); line-height:.92; letter-spacing:-.03em; margin:0; }
.deck { font-size:1.3rem; max-width:38rem; color:var(--soft); }
.actions { display:flex; gap:22px; align-items:center; margin-top:28px; }
.button { display:inline-block; background:var(--ink); color:var(--paper); text-decoration:none; padding:12px 16px; letter-spacing:.08em; text-transform:uppercase; font-size:12px; font-family:"Avenir Next","Segoe UI",sans-serif; border:0; cursor:pointer; }
.textlink { color:var(--soft); }
.strip { display:grid; grid-template-columns:repeat(3,1fr); border-top:1px solid var(--line); border-bottom:1px solid var(--line); }
.strip article { padding:28px 7vw 36px; }
.strip article + article { border-left:1px solid var(--line); }
.strip span { display:block; color:var(--seal); font-family:"Avenir Next","Segoe UI",sans-serif; letter-spacing:.14em; font-size:12px; }
.strip h2, .model h2, .notice h2 { font-weight:500; font-size:1.7rem; margin:8px 0; }
.model { display:grid; grid-template-columns:1fr 1fr; gap:48px; padding:8vh 7vw; }
.model ol { margin:0; padding-left:1.2rem; }
.model li { margin:0 0 14px; }
.notice, .foot { color:var(--soft); }
.notice { padding:0 7vw 6vh; max-width:46rem; }
.card { max-width:440px; margin:8vh auto; padding:0 24px 10vh; }
label { display:block; margin:16px 0 6px; font-family:"Avenir Next","Segoe UI",sans-serif; font-size:13px; letter-spacing:.06em; text-transform:uppercase; }
input { width:100%; background:transparent; border:0; border-bottom:1px solid var(--ink); padding:10px 0; font:inherit; color:inherit; }
button.button { width:100%; margin-top:22px; }
.err { color:var(--seal); }
@media (max-width:800px) {
  .strip, .model { grid-template-columns:1fr; }
  .strip article + article { border-left:0; border-top:1px solid var(--line); }
  .nav, .foot { flex-direction:column; align-items:flex-start; }
}
`;
var DASH_CSS = `
:root { --bg:#10110e; --bg2:#181a14; --line:#2e3126; --ink:#f4f1e6; --muted:#a3a496; --dim:#7d7f72; --acid:#e2ff57; }
* { box-sizing:border-box; }
html { background:var(--bg); color:var(--ink); }
body { margin:0; font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif; line-height:1.45; }
:focus-visible { outline:2px solid var(--acid); outline-offset:3px; }
a { color:var(--acid); }
button, input, textarea, .mono { font-family:ui-monospace,"SFMono-Regular","Cascadia Code",Menlo,Consolas,monospace; }
.wrap { max-width:1120px; margin:0 auto; padding:28px 22px 80px; }
header.top { display:flex; justify-content:space-between; gap:18px; align-items:flex-start; border-bottom:1px solid var(--line); padding-bottom:18px; }
.brand strong { display:block; letter-spacing:.18em; font-weight:500; font-size:14px; }
.brand em { color:var(--dim); font-style:normal; font-family:ui-monospace,monospace; font-size:12px; letter-spacing:.08em; }
.share { display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:flex-end; }
.lang-switch { display:flex; border:1px solid var(--line); }
.lang-switch a { padding:8px 12px; text-decoration:none; color:var(--ink); font-family:ui-monospace,monospace; letter-spacing:.12em; font-size:13px; }
.lang-switch a[aria-pressed="true"] { background:var(--acid); color:#14150f; }
input[readonly], textarea, input[name="id"] { background:#0c0d0a; color:var(--ink); border:1px solid var(--line); padding:10px 12px; }
#public-url { width:min(360px, 46vw); }
button { background:var(--acid); color:#14150f; border:0; padding:10px 12px; cursor:pointer; letter-spacing:.03em; }
button.ghost { background:transparent; color:var(--ink); border:1px solid var(--line); }
.pulse { color:var(--acid); font-family:ui-monospace,monospace; font-size:12px; letter-spacing:.14em; text-transform:uppercase; }
.pulse::before { content:""; display:inline-block; width:8px; height:8px; margin-right:8px; border-radius:50%; background:var(--acid); }
@media (prefers-reduced-motion:no-preference) {
  .pulse::before { animation:blink 1.6s steps(2) infinite; }
}
@keyframes blink { 50% { opacity:.25; } }
.lede { max-width:44rem; color:var(--muted); font-size:1.15rem; }
.stats { display:grid; grid-template-columns:repeat(4,1fr); gap:1px; background:var(--line); border:1px solid var(--line); margin:28px 0; }
.stat { background:var(--bg2); padding:18px 16px 20px; min-width:0; }
.stat .k { color:var(--dim); font-family:ui-monospace,monospace; font-size:11px; letter-spacing:.06em; text-transform:uppercase; line-height:1.35; margin:0 0 12px; }
.stat strong { display:block; font-family:ui-monospace,monospace; font-weight:500; font-size:clamp(1.6rem,3vw,2.4rem); letter-spacing:-.04em; color:var(--acid); overflow-wrap:anywhere; }
.stat .sub { color:var(--muted); font-family:ui-monospace,monospace; font-size:12px; margin:8px 0 0; }
.grid { display:grid; grid-template-columns:1.2fr .8fr; gap:28px; }
section { margin:34px 0; }
h2 { font-weight:500; font-size:clamp(1.8rem,3vw,2.6rem); letter-spacing:-.03em; margin:0 0 8px; }
.eyebrow { font-family:ui-monospace,monospace; color:var(--acid); letter-spacing:.16em; text-transform:uppercase; font-size:12px; margin:0 0 8px; }
svg { width:100%; height:auto; display:block; }
svg text { fill:var(--muted); font-size:12px; font-family:ui-monospace,monospace; }
svg rect { fill:var(--acid); }
.uas, .feed { list-style:none; margin:0; padding:0; }
.uas li, .feed li { display:flex; justify-content:space-between; gap:12px; border-top:1px solid var(--line); padding:8px 0; font-family:ui-monospace,monospace; font-size:13px; }
.feed li { display:block; color:var(--muted); }
.inspect { display:flex; flex-wrap:wrap; gap:8px; align-items:end; }
.inspect label { display:flex; flex-direction:column; gap:6px; font-family:ui-monospace,monospace; font-size:12px; letter-spacing:.08em; text-transform:uppercase; color:var(--dim); }
input[name="id"] { width:220px; }
dl { display:grid; grid-template-columns:14rem 1fr; gap:6px 16px; margin:16px 0 0; }
dt { color:var(--dim); }
dd { margin:0; overflow-wrap:anywhere; font-family:ui-monospace,monospace; font-size:13px; }
.movement { border-left:3px solid var(--acid); padding-left:18px; }
.prompt-bar { display:flex; justify-content:space-between; gap:12px; align-items:center; margin:18px 0 8px; }
.langs { display:flex; gap:8px; }
textarea.prompt { width:100%; min-height:320px; line-height:1.5; font-size:12.5px; }
.fine { color:var(--dim); font-size:.95rem; }
.owner { margin-top:18px; padding-top:14px; border-top:1px solid var(--line); }
.quota { margin:22px 0 4px; }
.quota-head { display:flex; justify-content:space-between; gap:12px; align-items:baseline; font-family:ui-monospace,monospace; font-size:13px; color:var(--muted); }
#quota-pct { white-space:nowrap; flex:none; }
.quota-track { margin-top:8px; height:12px; background:#0c0d0a; border:1px solid var(--line); overflow:hidden; }
.quota-fill { height:100%; background:var(--acid); }
.quota.is-looted .quota-fill { background:#ff5a36; }
.looted { margin:16px 0 8px; padding:22px 22px 16px; background:#e2ff57; color:#14150f; border:3px solid #14150f; box-shadow:8px 8px 0 #ff5a36; }
.looted h2 { color:#14150f; font-size:clamp(2rem,5vw,3.5rem); line-height:.95; margin:0 0 12px; }
.looted p { margin:8px 0; }
.looted-kicker { font-family:ui-monospace,monospace; letter-spacing:.18em; text-transform:uppercase; font-weight:700; margin:0 0 8px; }
.looted .countdown { font-family:ui-monospace,monospace; font-size:1.15rem; }
@media (max-width:900px) {
  .stats { grid-template-columns:1fr 1fr; }
  .grid, dl { grid-template-columns:1fr; }
  header.top, .share, .prompt-bar { flex-direction:column; align-items:stretch; }
  #public-url, input[name="profile"] { width:100%; }
}
@media (max-width:560px) {
  .stats { grid-template-columns:1fr; }
  .looted { box-shadow:4px 4px 0 #ff5a36; }
}
`;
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
      [UI.fieldPhone, idn.phone], [UI.fieldPlace, idn.city + " \xB7 " + idn.country], [UI.fieldKyc, idn.kyc_tier],
      [UI.fieldBalance, idn.balance_usd], [UI.fieldBtcBech, idn.btc_bech32], [UI.fieldBtcLegacy, idn.btc_legacy],
      [UI.fieldEth, idn.eth_address], [UI.fieldIban, idn.iban], [UI.fieldCard, idn.card_last4],
      [UI.fieldHash, idn.password_hash], [UI.fieldCreated, idn.created_at]
    ];
    rows.forEach(function (pair) {
      var dt = document.createElement("dt");
      dt.textContent = pair[0];
      var dd = document.createElement("dd");
      dd.textContent = String(pair[1]);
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
      var extra = r.identities ? " \u2014 " + r.identitiesLabel + " " + UI.profilesWord : "";
      li.textContent = r.timeLabel + " \u2014 " + r.lureLabel + " \u2014 " + r.countryLabel + " \u2014 " + r.ua + extra;
      ol.appendChild(li);
    });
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
function lureShell(title, main, robots) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="Quenhold is a fictional custody house. This website does not provide financial services and does not hold assets.">
<meta name="theme-color" content="#f3efe6">
<meta name="robots" content="${robots === "index" ? "index,follow" : "noindex"}">
<link rel="icon" href="data:image/svg+xml,${LURE_ICON}">
<style>${LURE_CSS}</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <a class="wordmark" href="/">Quenhold</a>
  <nav>
    <a href="/#safekeeping">Safekeeping</a>
    <a href="/#policy">Policy</a>
    <a href="/login">Client access</a>
  </nav>
</header>
<main id="main">${main}</main>
<footer class="foot">
  <span>Quenhold</span>
  <span>Fictional demonstration. No assets are held here.</span>
  <a href="/login">Client access</a>
</footer>
</body>
</html>`;
}
__name(lureShell, "lureShell");
function lurePage() {
  return lureShell(
    "Quenhold \u2014 Digital asset custody",
    `<section class="hero">
      <p class="eyebrow">Digital asset custody</p>
      <h1>Quiet safekeeping, written down.</h1>
      <p class="deck">Quenhold is built for funds, treasuries, and family offices that want segregated cold storage and a control policy an auditor can read. No retail app. No yield product.</p>
      <div class="actions">
        <a class="button" href="/login">Client access</a>
        <a class="textlink" href="#model">How a movement works</a>
      </div>
    </section>
    <section class="strip" id="safekeeping">
      <article><span>01</span><h2>Segregated</h2><p>Client assets are recorded apart from the firm's own funds.</p></article>
      <article><span>02</span><h2>Quorum</h2><p>A withdrawal needs the approvals named in the client's written policy.</p></article>
      <article><span>03</span><h2>Narrow</h2><p>Safekeeping only. No lending, no yield, no token listings.</p></article>
    </section>
    <section class="model" id="model">
      <div>
        <p class="eyebrow" id="policy">Control model</p>
        <h2>Three steps, one movement.</h2>
      </div>
      <ol>
        <li><strong>Instruction.</strong> The client sends a withdrawal request through the portal.</li>
        <li><strong>Policy.</strong> The quorum, the allowlist, and the amount band are checked.</li>
        <li><strong>Release.</strong> Keys that do not sit on a connected machine countersign the movement.</li>
      </ol>
    </section>
    <section class="notice">
      <h2>What this website is</h2>
      <p>Quenhold is a work of fiction. This website does not provide financial services, does not hold assets, and does not accept clients. It will never ask you for a seed phrase, a private key, or a payment.</p>
    </section>`,
    "index"
  );
}
__name(lurePage, "lurePage");
function loginPage(opts) {
  return lureShell(
    `${opts.title} \u2014 Quenhold`,
    `<section class="card">
      <p class="eyebrow">${esc(opts.kicker)}</p>
      <h1>${esc(opts.title)}</h1>
      <p>Do not type a password you use anywhere else. This form does not open an account. What you submit is discarded and is not stored.</p>
      ${opts.failed ? `<p class="err">Those credentials were not accepted.</p>` : ""}
      <form method="post" action="${esc(opts.action)}" autocomplete="off">
        <label for="email">Work email</label>
        <input id="email" name="email" type="text" autocomplete="off" autocapitalize="off" spellcheck="false">
        <label for="password">Passphrase</label>
        <input id="password" name="password" type="password" autocomplete="off">
        <button class="button" type="submit">Continue</button>
      </form>
    </section>`,
    "noindex"
  );
}
__name(loginPage, "loginPage");
function notFoundPage() {
  return lureShell(
    "Not found \u2014 Quenhold",
    `<section class="hero"><p class="eyebrow">404</p><h1>Page not found.</h1><p class="deck">That address is not part of this site.</p><div class="actions"><a class="button" href="/">Back to Quenhold</a></div></section>`,
    "noindex"
  );
}
__name(notFoundPage, "notFoundPage");
function backupsIndex() {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Index of /backups/</title></head>
<body><h1>Index of /backups/</h1><ul>
<li><a href="/backups/users_dump.sql">users_dump.sql</a></li>
<li><a href="/backups/wallets_export.csv">wallets_export.csv</a></li>
</ul></body></html>`;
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
function dashboardPage(opts) {
  const s = opts.stats;
  const t = COPY[opts.lang];
  const preview = opts.looted === true && !s.quota.reached;
  const frHidden = opts.lang === "fr" ? "" : " hidden";
  const enHidden = opts.lang === "en" ? "" : " hidden";
  const activity = s.activity.length ? s.activity.map((row) => {
    const extra = row.identities ? ` \u2014 ${esc(row.identitiesLabel)} ${esc(t.profilesWord)}` : "";
    return `<li>${esc(row.timeLabel)} \u2014 ${esc(row.lureLabel)} \u2014 ${esc(row.countryLabel)} \u2014 ${esc(row.ua)}${extra}</li>`;
  }).join("") : `<li>${esc(t.feedEmpty)}</li>`;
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
<meta name="theme-color" content="#10110e">
<meta name="robots" content="index,follow">
<meta property="og:title" content="${esc(t.ogTitle)}">
<meta property="og:description" content="${esc(t.ogDescription)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(opts.publicUrl)}">
<meta property="og:locale" content="${opts.lang === "en" ? "en_GB" : "fr_FR"}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="data:image/svg+xml,${DASH_ICON}">
<style>${DASH_CSS}</style>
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
    <ol class="feed" id="activity">${activity}</ol>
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
  <section class="movement" id="mouvement">
    <p class="eyebrow">${esc(t.moveEyebrow)}</p>
    <h2>${esc(t.moveTitle)}</h2>
    <p>${esc(t.moveIntro)}</p>
    <ol>
      <li>${esc(t.step1)}</li>
      <li>${esc(t.step2)}</li>
      <li>${esc(t.step3)}</li>
      <li>${esc(t.step4)}</li>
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
    quota: quotaView,
    countries: named(raw.countries, (code) => countryLabel(code, lang), lang),
    lures: named(raw.lures, (name) => lureLabel(name, lang), lang),
    userAgents: named(raw.userAgents, (name) => name, lang),
    activity,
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
  [/sqlmap/i, "sqlmap"],
  [/nmap/i, "Nmap"],
  [/nikto/i, "Nikto"],
  [/nuclei/i, "Nuclei"],
  [/masscan/i, "masscan"],
  [/zgrab/i, "ZGrab"],
  [/dirbuster/i, "DirBuster"],
  [/gobuster/i, "gobuster"],
  [/ffuf/i, "ffuf"],
  [/burp/i, "Burp"],
  [/acunetix/i, "Acunetix"],
  [/nessus/i, "Nessus"],
  [/python-requests/i, "python-requests"],
  [/aiohttp/i, "aiohttp"],
  [/go-http-client/i, "Go-http-client"],
  [/curl\//i, "curl"],
  [/wget\//i, "wget"],
  [/libwww/i, "libwww"],
  [/okhttp/i, "okhttp"],
  [/scrapy/i, "Scrapy"],
  [/semrush/i, "Semrush"],
  [/ahrefs/i, "Ahrefs"],
  [/gptbot|claudebot|googlebot|bingbot|petalbot/i, "crawler"],
  [/edg\//i, "Edge"],
  [/chrome\//i, "Chrome"],
  [/firefox\//i, "Firefox"],
  [/safari\//i, "Safari"],
  [/java\//i, "Java"]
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

// src/telemetry.ts
var SQL_UPSERT_COUNTERS = "INSERT INTO counters (key, n) VALUES ('requests', ?1), ('dumps', ?2), ('identities', ?3), ('bytes', ?4) ON CONFLICT(key) DO UPDATE SET n = n + excluded.n";
var SQL_UPSERT_BREAKDOWN = "INSERT INTO breakdown (kind, name, n) VALUES ('country', ?1, 1), ('lure', ?2, 1), ('ua', ?3, 1) ON CONFLICT(kind, name) DO UPDATE SET n = n + 1";
var SQL_INSERT_ACTIVITY = "INSERT INTO activity (ts, lure, country, ua, identities, bytes, dump) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)";
var SQL_UPSERT_SKETCH = "INSERT INTO sketches (name, blob) VALUES (?1, ?2) ON CONFLICT(name) DO UPDATE SET blob = excluded.blob";
var SQL_PRUNE_ACTIVITY = "DELETE FROM activity WHERE id NOT IN (SELECT id FROM activity ORDER BY id DESC LIMIT 80)";
var SQL_UPSERT_DAILY = "INSERT INTO counters (key, n) VALUES (?1, ?2), (?3, ?4), (?5, ?6) ON CONFLICT(key) DO UPDATE SET n = n + excluded.n";
var SQL_SELECT_COUNTERS = "SELECT key, n FROM counters";
var SQL_SELECT_ONE = "SELECT n FROM counters WHERE key = ?1";
var SQL_SELECT_BREAKDOWN = "SELECT kind, name, n FROM breakdown ORDER BY n DESC";
var SQL_SELECT_ACTIVITY = "SELECT id, ts, lure, country, ua, identities, bytes, dump FROM activity ORDER BY id DESC LIMIT 40";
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
  await db.prepare(SQL_INSERT_ACTIVITY).bind((/* @__PURE__ */ new Date()).toISOString(), lure, country, ua, identities, bytes, dumps).run();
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
function tracked(body, status, contentType, hit) {
  return {
    response: respond(body, status, contentType),
    hit: { ...hit, bytes: utf8Size(body) }
  };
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
function idWindow(url, fallback, maxLimit) {
  const limit = parseBounded(url.searchParams.get("limit"), fallback, 1, maxLimit);
  const maxPage = Math.max(1, Math.ceil(MAX_ID / limit));
  const page = parseBounded(url.searchParams.get("page"), 1, 1, maxPage);
  const start = (page - 1) * limit + 1;
  const count = Math.max(0, Math.min(limit, MAX_ID - start + 1));
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(start + i);
  return { page, limit, ids };
}
__name(idWindow, "idWindow");
function loadUsers(ids) {
  return ids.map((id) => generateIdentity(id));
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
function inspect(url, path) {
  const lang = resolveLang(url.searchParams.get("lang"));
  const raw = path.startsWith("/api/dashboard/inspect/") ? decodeURIComponent(path.slice("/api/dashboard/inspect/".length)) : url.searchParams.get("id") ?? url.searchParams.get("profile");
  const error = COPY[lang].inspectError;
  if (raw == null || raw === "" || !/^[1-9]\d{0,8}$/.test(raw)) return json({ error }, 400);
  const id = Number(raw);
  if (id < MIN_ID || id > MAX_ID) return json({ error }, 400);
  return json({ notice: "synthetic", id, identity: generateIdentity(id) });
}
__name(inspect, "inspect");
function detail(kind, idRaw, wallet) {
  if (!/^[1-9]\d{0,8}$/.test(idRaw)) {
    return tracked(JSON.stringify({ error: "not_found" }), 404, "application/json; charset=utf-8", {
      lure: kind,
      dump: false,
      identities: 0,
      seenIds: []
    });
  }
  const id = Number(idRaw);
  if (id > MAX_ID) {
    return tracked(JSON.stringify({ error: "not_found" }), 404, "application/json; charset=utf-8", {
      lure: kind,
      dump: false,
      identities: 0,
      seenIds: []
    });
  }
  const user = generateIdentity(id);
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
  const html = loginPage({ title, kicker, failed, action });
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
async function handle(request, env) {
  const url = new URL(request.url);
  const path = normalize(url.pathname);
  const method = request.method.toUpperCase();
  const db = env.DB;
  if (method === "GET" || method === "HEAD") {
    if (path === "/") return quiet(respond(lurePage(), 200, "text/html; charset=utf-8", "index"));
    if (path === "/robots.txt") {
      return quiet(respond(robotsTxt(originOf(url)), 200, "text/plain; charset=utf-8", "index"));
    }
    if (path === "/sitemap.xml") {
      return quiet(respond(sitemapXml(originOf(url)), 200, "application/xml; charset=utf-8", "index"));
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
        publicUrl: `${originOf(url)}${path}`,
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
      return quiet(inspect(url, path));
    }
  }
  if (await overDailyQuota(db, env)) return quotaWall();
  if (method !== "GET" && method !== "HEAD" && method !== "POST") {
    return tracked("method not allowed\n", 405, "text/plain; charset=utf-8", {
      lure: "probe",
      dump: false,
      identities: 0,
      seenIds: []
    });
  }
  if (path === "/api/dashboard/simulate") {
    if (method !== "POST" || !canSimulate(request, env)) {
      return quiet(respond("not found\n", 404, "text/plain; charset=utf-8"));
    }
    await discardBody(request);
    return { response: json({ ok: true }), hit: simulatedHit() };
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
      return tracked(JSON.stringify({ errors: [{ message: "mutations are disabled" }] }), 200, "application/json; charset=utf-8", {
        lure: "graphql",
        dump: false,
        identities: 0,
        seenIds: []
      });
    }
    const win = idWindow(url, 5, 10);
    const users = loadUsers(win.ids);
    return tracked(JSON.stringify({ data: { users } }), 200, "application/json; charset=utf-8", {
      lure: "graphql",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path === "/api/v1/users") {
    const win = idWindow(url, 20, 50);
    const users = loadUsers(win.ids);
    const body = JSON.stringify({ object: "list", page: win.page, limit: win.limit, total: MAX_ID, data: users });
    return tracked(body, 200, "application/json; charset=utf-8", {
      lure: "users_list",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path.startsWith("/api/v1/users/")) return detail("users_detail", path.slice("/api/v1/users/".length), false);
  if (path === "/api/v1/wallets") {
    const win = idWindow(url, 20, 50);
    const users = loadUsers(win.ids);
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
  if (path.startsWith("/api/v1/wallets/")) return detail("wallets_detail", path.slice("/api/v1/wallets/".length), true);
  if (path === "/api/v1/export") {
    const win = idWindow(url, 50, 200);
    const users = loadUsers(win.ids);
    return tracked(usersCsv(users), 200, "text/csv; charset=utf-8", {
      lure: "export_csv",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path === "/.env" || path.startsWith("/.env.")) {
    return tracked(ENV_FILE, 200, "text/plain; charset=utf-8", {
      lure: "env_file",
      dump: false,
      identities: 0,
      seenIds: []
    });
  }
  if (path === "/config.json") {
    return tracked(JSON.stringify(CONFIG_OBJECT), 200, "application/json; charset=utf-8", {
      lure: "config_json",
      dump: false,
      identities: 0,
      seenIds: []
    });
  }
  if (path === "/debug/config") {
    return tracked(JSON.stringify({ debug: true, config: CONFIG_OBJECT }), 200, "application/json; charset=utf-8", {
      lure: "debug_config",
      dump: false,
      identities: 0,
      seenIds: []
    });
  }
  if (path === "/.git/config") {
    return tracked(GIT_CONFIG, 200, "text/plain; charset=utf-8", {
      lure: "git_config",
      dump: false,
      identities: 0,
      seenIds: []
    });
  }
  if (path === "/.git/HEAD") {
    return tracked(GIT_HEAD, 200, "text/plain; charset=utf-8", {
      lure: "git_head",
      dump: false,
      identities: 0,
      seenIds: []
    });
  }
  if (path === "/backups") {
    return tracked(backupsIndex(), 200, "text/html; charset=utf-8", {
      lure: "backups_index",
      dump: false,
      identities: 0,
      seenIds: []
    });
  }
  if (path === "/backups/users_dump.sql") {
    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS);
    const users = loadUsers(win.ids);
    return tracked(usersSql(users), 200, "text/plain; charset=utf-8", {
      lure: "sql_dump",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  if (path === "/backups/wallets_export.csv") {
    const win = idWindow(url, DUMP_ROWS, DUMP_ROWS);
    const users = loadUsers(win.ids);
    return tracked(walletsCsv(users), 200, "text/csv; charset=utf-8", {
      lure: "csv_dump",
      dump: true,
      identities: users.length,
      seenIds: win.ids
    });
  }
  return tracked(notFoundPage(), 404, "text/html; charset=utf-8", {
    lure: "probe",
    dump: false,
    identities: 0,
    seenIds: []
  });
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
  index_default as default
};
//# sourceMappingURL=index.js.map
