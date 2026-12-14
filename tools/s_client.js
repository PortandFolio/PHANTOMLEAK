function $(id) { return document.getElementById(id); }
var LANG = document.documentElement.lang === "en" ? "en" : "fr";
function fillT(tpl, vars) { return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] == null ? m : vars[k]; }); }
function flash(btn, text) { var old = btn.textContent; btn.textContent = text; setTimeout(function () { btn.textContent = old; }, 1600); }
var share = $("share"), urlBox = $("public-url");
if (share && urlBox) {
  share.addEventListener("click", function () {
    var value = urlBox.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(function () { flash(share, UI.copied); }).catch(function () { urlBox.focus(); urlBox.select(); flash(share, UI.selected); });
    } else { urlBox.focus(); urlBox.select(); flash(share, UI.selected); }
  });
}
document.querySelectorAll("[data-set-lang]").forEach(function (a) {
  a.addEventListener("click", function () { try { localStorage.setItem("phantomleak-lang", a.getAttribute("data-set-lang")); } catch (e) {} });
});
var copy = $("copy-prompt");
if (copy) {
  copy.addEventListener("click", function () {
    var area = document.querySelector("textarea.prompt:not([hidden])");
    if (!area) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(area.value).then(function () { flash(copy, UI.promptCopied); }).catch(function () { area.focus(); area.select(); flash(copy, UI.selected); });
    } else { area.focus(); area.select(); flash(copy, UI.selected); }
  });
}
function rowText(parent, text) { var p = document.createElement("p"); p.textContent = text; parent.appendChild(p); return p; }
function renderIdentity(out, data) {
  out.replaceChildren();
  if (!data || data.error) { rowText(out, data && data.error ? data.error : "Lecture impossible."); return; }
  var idn = data.identity;
  rowText(out, UI.inspectNote.replace("{id}", String(idn.id)));
  var dl = document.createElement("dl");
  var rows = [
    [UI.fieldName, idn.full_name], [UI.fieldUser, idn.username], [UI.fieldEmail, idn.email],
    [UI.fieldPhone, idn.phone], [UI.fieldPlace, (idn.city ? idn.city + " \u00B7 " : "") + idn.country], [UI.fieldKyc, idn.kyc_tier],
    [UI.fieldBalance, idn.balance_usd], [UI.fieldBtcBech, idn.btc_bech32], [UI.fieldBtcLegacy, idn.btc_legacy],
    [UI.fieldEth, idn.eth_address], [UI.fieldIban, idn.iban], [UI.fieldCard, idn.card_last4],
    [UI.fieldHash, idn.password_hash], [UI.fieldCreated, idn.created_at]
  ];
  rows.forEach(function (pair) {
    var dt = document.createElement("dt"); dt.textContent = pair[0];
    var dd = document.createElement("dd"); dd.textContent = pair[1] == null ? "\u2014" : String(pair[1]);
    dl.appendChild(dt); dl.appendChild(dd);
  });
  out.appendChild(dl);
}
var form = $("inspect-form");
var profileInput = form ? form.querySelector("input[name=profile]") : null;
var inspectTicket = 0;
function lookupProfile(raw) {
  var out = $("inspect-out");
  if (!out) return;
  var ticket = ++inspectTicket;
  out.replaceChildren();
  if (!/^[1-9]\d{0,8}$/.test(raw) || Number(raw) > 600000000) { rowText(out, UI.inspectError); return; }
  rowText(out, UI.inspectSearching);
  fetch("/api/dashboard/inspect/" + encodeURIComponent(raw) + "?lang=" + LANG, { cache: "no-store", headers: { "cache-control": "no-store", pragma: "no-cache" } })
    .then(function (res) { return res.json(); })
    .then(function (data) { if (ticket === inspectTicket) renderIdentity(out, data); })
    .catch(function () { if (ticket !== inspectTicket) return; out.replaceChildren(); rowText(out, UI.inspectFail); });
}
if (form && profileInput) {
  form.addEventListener("submit", function (event) { event.preventDefault(); lookupProfile(String(profileInput.value || "").trim()); });
}
var example = $("example-id");
if (example && profileInput && form) {
  example.addEventListener("click", function () { profileInput.value = "42"; form.requestSubmit(); });
}
function setText(id, text) { var el = $(id); if (el && text != null) el.textContent = text; }
function renderBarList(ul, rows) {
  if (!ul) return;
  ul.replaceChildren();
  var list = rows || [];
  if (!list.length) { var e0 = document.createElement("li"); e0.className = "empty"; e0.textContent = UI.empty; ul.appendChild(e0); return; }
  var max = 1;
  list.forEach(function (r) { if (r.count > max) max = r.count; });
  list.forEach(function (r) {
    var li = document.createElement("li");
    var a = document.createElement("span"); a.className = "bl-label"; a.textContent = r.label;
    var b = document.createElement("span"); b.className = "bl-n"; b.textContent = r.countLabel;
    if (r.note) { var sm = document.createElement("small"); sm.textContent = r.note; b.appendChild(sm); }
    var tr = document.createElement("div"); tr.className = "bl-track";
    var i = document.createElement("i"); i.style.width = (r.count > 0 ? Math.max(2, Math.round(r.count / max * 100)) : 0) + "%";
    tr.appendChild(i);
    li.appendChild(a); li.appendChild(b); li.appendChild(tr);
    ul.appendChild(li);
  });
}
function cell(tr, text, cls) { var td = document.createElement("td"); if (cls) td.className = cls; td.textContent = text; tr.appendChild(td); return td; }
function renderPaths(rows) {
  var body = $("paths-body");
  if (!body) return;
  body.replaceChildren();
  var list = rows || [];
  if (!list.length) { var tr0 = document.createElement("tr"); var td0 = cell(tr0, UI.pathsEmpty, "fine"); td0.colSpan = 5; body.appendChild(tr0); return; }
  list.forEach(function (r, idx) {
    var tr = document.createElement("tr");
    cell(tr, String(idx + 1), "rk");
    var tdp = document.createElement("td"); var code = document.createElement("code"); code.className = "path"; code.textContent = r.path; tdp.appendChild(code); tr.appendChild(tdp);
    var tdc = document.createElement("td"); var tag = document.createElement("span"); tag.className = "tag " + String(r.category).replace(/[^a-z]/g, ""); tag.textContent = r.categoryLabel; tdc.appendChild(tag); tr.appendChild(tdc);
    cell(tr, r.countLabel, "n");
    var tds = document.createElement("td"); tds.className = "n";
    var bar = document.createElement("span"); bar.className = "share-bar"; var bi = document.createElement("i"); bi.style.width = Math.min(100, Math.round(r.share)) + "%"; bar.appendChild(bi);
    tds.appendChild(bar); tds.appendChild(document.createTextNode(r.shareLabel)); tr.appendChild(tds);
    body.appendChild(tr);
  });
}
function renderLedger(rows) {
  var body = $("ledger-body");
  if (!body) return;
  body.replaceChildren();
  (rows || []).forEach(function (r) {
    var tr = document.createElement("tr");
    var tdw = document.createElement("td"); var code = document.createElement("code"); code.textContent = r.week; tdw.appendChild(code); tr.appendChild(tdw);
    cell(tr, r.requestsLabel, "n"); cell(tr, r.dumpsLabel, "n"); cell(tr, r.identitiesLabel, "n");
    var tds = document.createElement("td"); var tag = document.createElement("span"); tag.className = "tag" + (r.active ? " status-active" : ""); tag.textContent = r.statusLabel; tds.appendChild(tag); tr.appendChild(tds);
    body.appendChild(tr);
  });
}
function renderFeed(ol, rows) {
  if (!ol) return;
  ol.replaceChildren();
  var list = rows || [];
  if (!list.length) { var li0 = document.createElement("li"); li0.textContent = UI.feedEmpty; ol.appendChild(li0); return; }
  list.forEach(function (r) {
    var li = document.createElement("li");
    var time = document.createElement("span"); time.className = "feed-time"; time.textContent = r.timeLabel;
    var what = document.createElement("span"); what.className = "feed-what"; what.textContent = r.lureLabel;
    if (r.path) { var code = document.createElement("code"); code.className = "feed-path"; code.textContent = r.path; what.appendChild(code); }
    if (r.identities) what.appendChild(document.createTextNode(" \u00B7 " + r.identitiesLabel + " " + UI.profilesWord));
    var who = document.createElement("span"); who.className = "feed-who"; who.textContent = r.countryLabel + " \u00B7 " + r.ua;
    if (r.asn_org) { var op = document.createElement("span"); op.className = "feed-op"; op.textContent = r.asn_org; who.appendChild(op); }
    li.appendChild(time); li.appendChild(what); li.appendChild(who);
    ol.appendChild(li);
  });
}
var chartUi = { aria: UI.chartAria, req: UI.tipReq, dumps: UI.tipDumps, ids: UI.tipIds, empty: UI.chartEmpty, sep: LANG === "en" ? "," : "\u202F" };
function renderCharts(ts) {
  if (!ts) return;
  var h = $("chart-hourly"), d = $("chart-daily");
  if (h) h.innerHTML = obsChartSvg(ts.hourly24h || [], chartUi);
  if (d) d.innerHTML = obsChartSvg(ts.daily14d || [], chartUi);
  var tr = $("chart-trunc");
  if (tr) tr.hidden = !ts.hourlyTruncated;
}
document.querySelectorAll("button[data-range]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var range = btn.getAttribute("data-range");
    document.querySelectorAll("button[data-range]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
    var h = $("chart-hourly"), d = $("chart-daily");
    if (h) h.hidden = range !== "hourly";
    if (d) d.hidden = range !== "daily";
  });
});
function renderPerf(d) {
  var p = d.performance;
  if (!p) return;
  setText("perf-conv", p.conversionLabel);
  setText("perf-conv-sub", d.dumps > 0 ? fillT(UI.kpiConvSub, { dumps: d.dumpsLabel, requests: d.requestsLabel }) : fillT(UI.kpiConvZero, { requests: d.requestsLabel }));
  setText("perf-rate", p.avgLabel);
  setText("perf-rate-sub", p.peakHour24h && p.peakHour24h.hour ? fillT(UI.kpiRateSub, { peak: p.peakHour24h.label + " (" + p.peakHour24h.requests + ")" }) : UI.kpiRateNoPeak);
  setText("perf-vol", d.bytesLabel);
  setText("perf-rot", p.rotationWeek);
  setText("perf-rot-sub", fillT(UI.kpiRotSub, { next: p.nextWeek, when: p.nextRolloverLabel }));
}
var keepPreview = document.body.dataset.previewLooted === "1";
function applyQuota(q) {
  if (!q) return;
  var box = $("quota");
  if (box && q.resetsAtUtc) box.setAttribute("data-resets", q.resetsAtUtc);
  setText("quota-label", q.label);
  setText("quota-pct", q.percentLabel);
  var pct = Number(q.percentUsed) || 0;
  var shown = (Number(q.dailyHits) > 0) ? Math.max(0.8, Math.min(100, pct)) : 0;
  var fillEl = $("quota-fill");
  if (fillEl) fillEl.style.width = shown + "%";
  var track = $("quota-track");
  if (track) track.setAttribute("aria-valuenow", String(Math.round(Math.min(100, pct))));
  var show = keepPreview || !!q.reached;
  var banner = $("looted");
  if (banner) banner.hidden = !show;
  if (box) box.classList.toggle("is-looted", show);
  setText("looted-hits", q.dailyHitsLabel);
  setText("looted-ids", q.dailyIdentitiesLabel);
  setText("looted-dumps", q.dailyDumpsLabel);
}
function apply(data) {
  setText("stat-requests", data.requestsLabel);
  setText("stat-dumps", data.dumpsLabel);
  setText("stat-identities", data.identitiesLabel);
  setText("stat-bytes", data.bytesLabel);
  setText("stat-wasted", data.wastedLabel);
  setText("stat-premium", data.premiumLabel);
  setText("stat-batches", data.batchesLabel);
  setText("stat-unique", data.uniqueLabel);
  setText("stat-reservoir", data.reservoirLabel);
  renderCharts(data.timeseries);
  renderPaths(data.top_paths);
  renderLedger(data.weekly_ledger);
  renderPerf(data);
  renderBarList($("profiles"), (data.bot_profiles || []).map(function (p) { return { label: p.label, count: p.count, countLabel: p.countLabel, note: p.shareLabel }; }));
  renderBarList($("countries"), data.countries);
  renderBarList($("operators"), data.top_operators);
  renderBarList($("lures"), data.lures);
  renderBarList($("uas"), data.userAgents);
  renderFeed($("activity"), data.activity);
  if (data.analytics_window) {
    setText("paths-note", fillT(UI.pathsNote, { n: data.analytics_window.sampleSizeLabel }));
    setText("window-note", fillT(UI.windowNote, { n: data.analytics_window.sampleSizeLabel, limit: String(data.analytics_window.limit) }));
  }
  setText("rotation-badge", data.rotationBadge);
  applyQuota(data.quota);
}
function tickCountdown() {
  var box = $("quota"), el = $("quota-countdown");
  if (!box || !el) return;
  var end = Date.parse(box.getAttribute("data-resets") || "");
  if (!end) return;
  var total = Math.floor(Math.max(0, end - Date.now()) / 1000);
  el.textContent = Math.floor(total / 3600) + " h " + String(Math.floor((total % 3600) / 60)).padStart(2, "0") + " min " + String(total % 60).padStart(2, "0") + " s";
}
function refresh() {
  if (document.hidden) return;
  fetch("/api/dashboard/stats?lang=" + LANG, { cache: "no-store" }).then(function (res) { return res.ok ? res.json() : null; }).then(function (data) { if (data) apply(data); }).catch(function () {});
}
var sim = $("simulate");
if (sim) {
  sim.addEventListener("submit", function (event) {
    event.preventDefault();
    var headers = {};
    var key = new URLSearchParams(location.search).get("key");
    if (key) headers["x-dashboard-key"] = key;
    fetch("/api/dashboard/simulate", { method: "POST", headers: headers }).then(function () { refresh(); });
  });
}
refresh();
tickCountdown();
setInterval(tickCountdown, 1000);
setInterval(refresh, document.body.dataset.live === "1" ? 10000 : 20000);
