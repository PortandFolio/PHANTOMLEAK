function obsHref(lang, preview) {
  return "?lang=" + lang + (preview ? "&preview_looted=1" : "");
}
function obsBarList(id, rows, empty, cls) {
  if (!rows || rows.length === 0) return '<ul class="blist" id="' + id + '"><li class="empty">' + esc(empty) + "</li></ul>";
  const max = Math.max(...rows.map((r) => r.count), 1);
  const items = rows.map((r) => {
    const w = r.count > 0 ? Math.max(2, Math.round(r.count / max * 100)) : 0;
    const note = r.note ? "<small>" + esc(r.note) + "</small>" : "";
    return '<li><span class="bl-label">' + esc(r.label) + '</span><span class="bl-n">' + esc(r.countLabel) + note + '</span><div class="bl-track"><i style="width:' + w + '%"></i></div></li>';
  }).join("");
  return '<ul class="blist' + (cls ? " " + cls : "") + '" id="' + id + '">' + items + "</ul>";
}
function obsPathRows(rows, t) {
  if (!rows || rows.length === 0) return '<tr><td colspan="5" class="fine">' + esc(t.pathsEmpty) + "</td></tr>";
  return rows.map((r, i) => '<tr><td class="rk">' + (i + 1) + '</td><td><code class="path">' + esc(r.path) + '</code></td><td><span class="tag ' + esc(r.category) + '">' + esc(r.categoryLabel) + '</span></td><td class="n">' + esc(r.countLabel) + '</td><td class="n"><span class="share-bar"><i style="width:' + Math.min(100, Math.round(r.share)) + '%"></i></span>' + esc(r.shareLabel) + "</td></tr>").join("");
}
function obsLedgerRows(rows, t) {
  return rows.map((r) => '<tr><td><code>' + esc(r.week) + '</code></td><td class="n">' + esc(r.requestsLabel) + '</td><td class="n">' + esc(r.dumpsLabel) + '</td><td class="n">' + esc(r.identitiesLabel) + '</td><td><span class="tag' + (r.active ? " status-active" : "") + '">' + esc(r.statusLabel) + "</span></td></tr>").join("");
}
function obsPerf(s, t) {
  const p = s.performance;
  const conv = s.dumps > 0 ? fill(t.kpiConvSub, { dumps: s.dumpsLabel, requests: s.requestsLabel }) : fill(t.kpiConvZero, { requests: s.requestsLabel });
  const peak = p.peakHour24h && p.peakHour24h.hour ? fill(t.kpiRateSub, { peak: p.peakHour24h.label + " (" + formatNum(p.peakHour24h.requests, s.lang) + ")" }) : t.kpiRateNoPeak;
  return { conv, peak, rot: fill(t.kpiRotSub, { next: p.nextWeek, when: p.nextRolloverLabel }) };
}
function obsChartUi(t, lang) {
  return { aria: t.chartAria, req: t.tipReq, dumps: t.tipDumps, ids: t.tipIds, empty: t.chartEmpty, sep: lang === "en" ? "," : "\u202F" };
}
function dashboardPage(opts) {
  const s = opts.stats;
  const lang = opts.lang;
  const t = { ...COPY[lang], ...OBS[lang] };
  s.lang = lang;
  const preview = opts.looted === true && !s.quota.reached;
  const frHidden = lang === "fr" ? "" : " hidden";
  const enHidden = lang === "en" ? "" : " hidden";
  const href = (l) => obsHref(l, preview);
  const activity = s.activity.length ? s.activity.map((row) => feedItem(row, t)).join("") : "<li>" + esc(t.feedEmpty) + "</li>";
  const owner = opts.simulate ? '<form id="simulate" class="owner" method="post" action="/api/dashboard/simulate"><button type="submit">' + esc(t.simButton) + '</button><p class="fine">' + esc(t.simNote) + "</p></form>" : "";
  const uiJson = JSON.stringify(t).replace(/</g, "\\u003c");
  const perf = obsPerf(s, t);
  const cui = obsChartUi(t, lang);
  const profileRows = s.bot_profiles.map((p) => ({ label: p.label, count: p.count, countLabel: p.countLabel, note: p.shareLabel }));
  const nav = [["overview", t.navOverview], ["traffic", t.navTraffic], ["actors", t.navActors], ["log", t.navLog], ["methodology", t.navMethod]].map((x) => '<a href="#' + x[0] + '">' + esc(x[1]) + "</a>").join("");
  const methodPoints = t.methPoints.map((p) => "<li>" + esc(p) + "</li>").join("");
  const canonical = opts.canonicalUrl;
  return '<!DOCTYPE html>\n<html lang="' + lang + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    "<title>" + esc(t.title) + "</title>\n" +
    '<meta name="description" content="' + esc(t.description) + '">\n' +
    '<meta name="theme-color" content="#f6f4ef">\n<meta name="robots" content="index,follow">\n' +
    '<link rel="canonical" href="' + esc(canonical) + '">\n' +
    '<meta property="og:title" content="' + esc(t.ogTitle) + '">\n<meta property="og:description" content="' + esc(t.ogDescription) + '">\n<meta property="og:type" content="website">\n<meta property="og:url" content="' + esc(canonical) + '">\n<meta property="og:locale" content="' + (lang === "en" ? "en_GB" : "fr_FR") + '">\n<meta name="twitter:card" content="summary">\n' +
    '<link rel="icon" href="data:image/svg+xml,' + DASH_ICON + '">\n' +
    "<style>" + DASH_CSS + "</style>\n" +
    '<script>\n(function () {\n  try {\n    var params = new URLSearchParams(location.search);\n    var fromUrl = params.get("lang");\n    if (fromUrl === "en" || fromUrl === "fr") {\n      localStorage.setItem("phantomleak-lang", fromUrl);\n      return;\n    }\n    var saved = localStorage.getItem("phantomleak-lang");\n    if (saved === "en" || saved === "fr") {\n      params.set("lang", saved);\n      location.replace(location.pathname + "?" + params.toString() + location.hash);\n    }\n  } catch (e) {}\n})();\n<\/script>\n</head>\n' +
    '<body data-live="' + (opts.live ? "1" : "0") + '" data-preview-looted="' + (preview ? "1" : "0") + '">\n' +
    '<header class="top" id="top"><div class="top-in">\n' +
    '  <a class="brand" href="#overview"><span class="wm">PhantomLeak</span><span class="wm-sub">' + esc(t.brandSub) + '<span class="live"><i></i>' + esc(t.liveBadge) + "</span></span></a>\n" +
    '  <nav class="sections" aria-label="' + esc(t.navAria) + '">' + nav + "</nav>\n" +
    '  <nav class="lang-switch" aria-label="' + esc(t.langLabel) + '"><a data-set-lang="fr" href="' + esc(href("fr")) + '" aria-pressed="' + (lang === "fr" ? "true" : "false") + '" hreflang="fr">FR</a><a data-set-lang="en" href="' + esc(href("en")) + '" aria-pressed="' + (lang === "en" ? "true" : "false") + '" hreflang="en">EN</a></nav>\n' +
    '</div></header>\n<main class="wrap">\n' +
    '<section id="overview" class="hero">\n  <p class="eyebrow">' + esc(t.heroEyebrow) + "</p>\n  <h1>" + esc(t.heroTitle) + '</h1>\n  <p class="summary">' + esc(t.heroSummary) + '</p>\n  <p class="rot" id="rotation-badge">' + esc(fill(t.rotationBadge, { week: s.rotationWeek })) + "</p>\n" +
    '  <div class="share"><span class="lbl">' + esc(t.shareTitle) + '</span><input id="public-url" readonly value="' + esc(opts.publicUrl) + '" aria-label="' + esc(t.urlLabel) + '"><button id="share" type="button">' + esc(t.share) + "</button></div>\n" +
    "  " + quotaMarkup(s, opts.looted === true, t) + "\n" +
    '  <noscript><p class="fine">' + esc(t.noscript) + "</p></noscript>\n" +
    '  <div class="stats">\n' +
    '    <article class="stat"><p class="k">' + esc(t.kpiAttacks) + '</p><strong id="stat-requests">' + esc(s.requestsLabel) + "</strong></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiDumps) + '</p><strong id="stat-dumps">' + esc(s.dumpsLabel) + '</strong><p class="sub">' + esc(t.kpiDumpsSub) + "</p></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiIdentities) + '</p><strong id="stat-identities">' + esc(s.identitiesLabel) + '</strong><p class="sub">' + esc(t.kpiOf) + ' <span id="stat-reservoir">' + esc(s.reservoirLabel) + "</span> \u00B7 " + esc(t.kpiAbout) + ' <span id="stat-unique">' + esc(s.uniqueLabel) + "</span> " + esc(t.kpiDistinct) + "</p></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiVolume) + '</p><strong id="stat-bytes">' + esc(s.bytesLabel) + "</strong></article>\n" +
    "  </div>\n" +
    '  <div class="stats s3">\n' +
    '    <article class="stat"><p class="k">' + esc(t.kpiWaste) + '</p><strong id="stat-wasted">' + esc(s.wastedLabel) + '</strong><p class="sub">' + esc(t.kpiWasteSub) + "</p></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiPremium) + '</p><strong id="stat-premium">' + esc(s.premiumLabel) + '</strong><p class="sub">' + esc(t.kpiPremiumSub) + "</p></article>\n" +
    '    <article class="stat"><p class="k">' + esc(t.kpiBatches) + '</p><strong id="stat-batches">' + esc(s.batchesLabel) + '</strong><p class="sub">' + esc(t.kpiBatchesSub) + "</p></article>\n" +
    "  </div>\n</section>\n" +
    '<section id="traffic">\n' +
    '  <div class="head-row"><div><p class="eyebrow">' + esc(t.chartEyebrow) + "</p><h2>" + esc(t.chartTitle) + '</h2></div><div class="seg" role="group" aria-label="' + esc(t.rangeLabel) + '"><button type="button" data-range="hourly" aria-pressed="true">' + esc(t.range24) + '</button><button type="button" data-range="daily" aria-pressed="false">' + esc(t.range14) + "</button></div></div>\n" +
    '  <div class="card"><div class="chart" id="chart-hourly" data-range="hourly">' + obsChartSvg(s.timeseries.hourly24h, cui) + '</div><div class="chart" id="chart-daily" data-range="daily" hidden>' + obsChartSvg(s.timeseries.daily14d, cui) + "</div>\n" +
    '    <div class="legend"><span class="a"><i></i>' + esc(t.legendReq) + '</span><span class="b"><i></i>' + esc(t.legendDumps) + '</span></div>\n    <p class="fine">' + esc(t.chartNote) + '</p><p class="fine" id="chart-trunc"' + (s.timeseries.hourlyTruncated ? "" : " hidden") + ">" + esc(t.chartTrunc) + "</p></div>\n" +
    '  <div class="two" style="margin-top:18px">\n' +
    '    <div class="card" id="paths-card"><p class="eyebrow">' + esc(t.pathsEyebrow) + "</p><h2>" + esc(t.pathsTitle) + '</h2><p class="fine" id="paths-note">' + esc(fill(t.pathsNote, { n: s.analytics_window.sampleSizeLabel })) + '</p><div class="tbl-wrap"><table class="tbl" id="paths"><thead><tr><th class="rk">' + esc(t.thRank) + "</th><th>" + esc(t.thPath) + "</th><th>" + esc(t.thCategory) + '</th><th class="n">' + esc(t.thHits) + '</th><th class="n">' + esc(t.thShare) + '</th></tr></thead><tbody id="paths-body">' + obsPathRows(s.top_paths, t) + "</tbody></table></div></div>\n" +
    '    <div class="card"><p class="eyebrow">' + esc(t.perfEyebrow) + "</p><h2>" + esc(t.ledgerTitle) + '</h2><p class="fine">' + esc(t.ledgerNote) + '</p><div class="tbl-wrap"><table class="tbl" id="ledger"><thead><tr><th>' + esc(t.thWeek) + '</th><th class="n">' + esc(t.thReq) + '</th><th class="n">' + esc(t.thDumps) + '</th><th class="n">' + esc(t.thIds) + "</th><th>" + esc(t.thStatus) + '</th></tr></thead><tbody id="ledger-body">' + obsLedgerRows(s.weekly_ledger, t) + "</tbody></table></div></div>\n" +
    "  </div>\n" +
    '  <div style="margin-top:28px"><p class="eyebrow">' + esc(t.perfEyebrow) + "</p><h2>" + esc(t.perfTitle) + "</h2></div>\n" +
    '  <div class="kpis">\n' +
    '    <article class="kpi threat"><p class="k">' + esc(t.kpiConv) + '</p><strong id="perf-conv">' + esc(s.performance.conversionLabel) + '</strong><p class="sub" id="perf-conv-sub">' + esc(perf.conv) + "</p></article>\n" +
    '    <article class="kpi"><p class="k">' + esc(t.kpiRate) + '</p><strong id="perf-rate">' + esc(s.performance.avgLabel) + '</strong><p class="sub" id="perf-rate-sub">' + esc(perf.peak) + "</p></article>\n" +
    '    <article class="kpi"><p class="k">' + esc(t.kpiVol) + '</p><strong id="perf-vol">' + esc(s.bytesLabel) + '</strong><p class="sub">' + esc(t.kpiVolSub) + "</p></article>\n" +
    '    <article class="kpi"><p class="k">' + esc(t.kpiRot) + '</p><strong id="perf-rot">' + esc(s.performance.rotationWeek) + '</strong><p class="sub" id="perf-rot-sub">' + esc(perf.rot) + "</p></article>\n" +
    "  </div>\n</section>\n" +
    '<section id="actors">\n  <p class="eyebrow">' + esc(t.profilesEyebrow) + "</p>\n  <h2>" + esc(t.profilesTitle) + '</h2>\n  <p class="fine">' + esc(t.profilesNote) + '</p>\n  <div class="three" style="margin-top:14px">\n' +
    '    <div class="card"><h3>' + esc(t.profilesTitle) + "</h3>" + obsBarList("profiles", profileRows, t.empty, "threat") + "</div>\n" +
    '    <div class="card"><h3>' + esc(t.countriesTitle) + "</h3>" + obsBarList("countries", s.countries, t.empty, "") + "</div>\n" +
    '    <div class="card"><h3>' + esc(t.operatorsTitle) + "</h3>" + obsBarList("operators", s.top_operators, t.empty, "") + "</div>\n" +
    "  </div>\n" +
    '  <div class="two" style="margin-top:18px;grid-template-columns:1fr 1fr">\n' +
    '    <div class="card"><h3>' + esc(t.luresTitle) + "</h3>" + obsBarList("lures", s.lures, t.empty, "") + "</div>\n" +
    '    <div class="card"><h3>' + esc(t.uaTitle) + "</h3>" + obsBarList("uas", s.userAgents, t.empty, "") + "</div>\n" +
    '  </div>\n  <p class="fine" id="window-note">' + esc(fill(t.windowNote, { n: s.analytics_window.sampleSizeLabel, limit: formatNum(s.analytics_window.limit, lang) })) + "</p>\n</section>\n" +
    '<section id="log">\n  <p class="eyebrow">' + esc(t.logEyebrow) + "</p>\n  <h2>" + esc(t.logTitle) + '</h2>\n  <p class="fine" id="feed-note">' + esc(t.feedNote) + '</p>\n  <ol class="feed" id="activity">' + activity + "</ol>\n</section>\n" +
    '<div id="methodology">\n' +
    '<section id="inspecteur">\n  <p class="eyebrow">' + esc(t.inspectEyebrow) + "</p>\n  <h2>" + esc(t.inspectTitleObs) + '</h2>\n  <p class="fine">' + esc(t.inspectHint) + '</p>\n  <form id="inspect-form" class="inspect" action="/api/dashboard/inspect" method="get">\n    <input type="hidden" name="lang" value="' + lang + '">\n    <label>' + esc(t.inspectField) + '\n      <input name="profile" inputmode="numeric" autocomplete="off" required placeholder="42">\n    </label>\n    <button type="submit">' + esc(t.inspectSubmit) + '</button>\n    <button type="button" id="example-id" class="ghost">' + esc(t.inspectExample) + '</button>\n  </form>\n  <div id="inspect-out"></div>\n</section>\n' +
    '<section id="methode">\n  <p class="eyebrow">' + esc(t.methEyebrow) + "</p>\n  <h2>" + esc(t.methTitle) + '</h2>\n  <p>' + esc(t.methIntro) + '</p>\n  <ul class="method-list">' + methodPoints + '</ul>\n  <p class="fine"><a href="/api/dashboard/stats?lang=' + lang + '" rel="nofollow">' + esc(t.apiLink) + " \u2192 /api/dashboard/stats</a></p>\n</section>\n" +
    narrativeSection(t) + "\n" +
    '<section class="movement" id="mouvement">\n  <p class="eyebrow">' + esc(t.moveEyebrow) + "</p>\n  <h2>" + esc(t.moveTitle) + "</h2>\n  <p>" + esc(t.moveIntro) + "</p>\n  <ol>\n    <li>" + esc(t.step1) + "</li>\n    <li>" + esc(t.step2) + "</li>\n    <li>" + esc(t.step3) + "</li>\n    <li>" + esc(t.step4) + "</li>\n    <li>" + esc(t.step5) + '</li>\n  </ol>\n  <div class="prompt-bar"><button id="copy-prompt" type="button">' + esc(t.copyPrompt) + '</button></div>\n' +
    '  <textarea class="prompt" data-lang="fr" readonly' + frHidden + ">" + esc(PROMPT_FR) + '</textarea>\n  <textarea class="prompt" data-lang="en" readonly' + enHidden + ">" + esc(PROMPT_EN) + "</textarea>\n  " + owner + "\n</section>\n" +
    "</div>\n" +
    '<footer class="foot"><span>' + esc(t.footPrivacy) + '</span><span><a href="/api/dashboard/stats?lang=' + lang + '" rel="nofollow">API JSON</a></span></footer>\n</main>\n' +
    "<script>" + dashScript(uiJson) + "<\/script>\n</body>\n</html>";
}
function dashScript(uiJson) {
  return "(function () {\nvar UI = " + uiJson + ";\n" + OBS_CHART_SRC + "\n" + OBS_CLIENT_SRC + "\n})();\n";
}
