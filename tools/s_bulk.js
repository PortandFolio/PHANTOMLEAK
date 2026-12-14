// ---- v7: bulk dump engine (lean deterministic rows, streamed; per-download canary tokens) ----
var BK_WORDS = "__BIP39__".split(" ");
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
