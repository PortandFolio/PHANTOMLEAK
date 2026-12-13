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
