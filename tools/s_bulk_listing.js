
function listingEntries(week) {
  const sqlBase = dumpName("sql", week);
  return [
    [sqlBase, "sql", 0],
    [sqlBase.replace(".sql", "_part-001-of-003.sql"), "sql", 0],
    [sqlBase.replace(".sql", "_part-002-of-003.sql"), "sql", 0],
    [sqlBase.replace(".sql", "_part-003-of-003.sql"), "sql", 0],
    [dumpName("custody", week), "wcsv", 0],
    [dumpName("jsonl", week), "jsonl", 0],
    [dumpName("combo", week), "combo", 0],
    [dumpName("fullz", week), "fullz", 1],
    [dumpName("cards", week), "cards", 1],
    [dumpName("wallet", week), "wallet", 2],
    ["backup.sql", "sql", 21],
    ["database.sql", "sql", 35],
    ["users.csv", "csv", 48],
    ["clients.json", "json", 48],
    ["export.jsonl", "ujsonl", 62]
  ];
}
function listingBytes(kind, name, week) {
  const rows = bulkRowCount(kind, name.replace(/_part-\d{3}-of-\d{3}/, ""), week, 0);
  const raw = rngForId(5, "size:" + week + ":" + name);
  return Math.floor(rows * BK_AVG_BYTES[kind] * (0.97 + raw() / 4294967296 * 0.06));
}
function backupsIndex(week, dir) {
  const d = (dir || "/backups") + "/";
  const sqlOnly = d === "/sql/";
  const files = listingEntries(week).filter(function (f) { return !sqlOnly || /\.sql$/.test(f[0]); });
  const rows = ['<a href="../">../</a>'];
  for (const f of files) {
    const name = f[0];
    const size = String(listingBytes(f[1], name, week));
    rows.push('<a href="' + d + name + '">' + name + "</a>" + " ".repeat(Math.max(1, 52 - name.length)) + listingStamp(week, name, f[2]) + " ".repeat(Math.max(1, 20 - size.length)) + size);
  }
  return '<!DOCTYPE html>\n<html>\n<head><title>Index of ' + d + '</title></head>\n<body>\n<h1>Index of ' + d + '</h1><hr><pre>' + rows.join("\n") + '\n</pre><hr></body>\n</html>\n';
}
