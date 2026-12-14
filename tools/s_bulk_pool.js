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
