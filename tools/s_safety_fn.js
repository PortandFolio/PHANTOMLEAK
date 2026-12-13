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
