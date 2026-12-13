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
