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
