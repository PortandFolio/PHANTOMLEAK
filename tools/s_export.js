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

