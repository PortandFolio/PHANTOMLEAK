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
