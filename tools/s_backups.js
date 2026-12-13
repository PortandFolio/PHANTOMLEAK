function backupsIndex(week) {
  const a = dumpName("sql", week);
  const b = dumpName("custody", week);
  const c = dumpName("jsonl", week);
  return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Index of /backups/</title></head>\n<body><h1>Index of /backups/</h1><ul>\n' +
    '<li><a href="/backups/' + a + '">' + a + "</a></li>\n" +
    '<li><a href="/backups/' + b + '">' + b + "</a></li>\n" +
    '<li><a href="/backups/' + c + '">' + c + "</a></li>\n" +
    "</ul></body></html>";
}
