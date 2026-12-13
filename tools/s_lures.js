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
