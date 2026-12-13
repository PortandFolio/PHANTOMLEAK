function obsChartSvg(points, ui) {
  var W = 760, H = 270, L = 48, R = 14, T = 16, B = 36;
  var n = points.length;
  function e(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function fmt(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ui.sep || ","); }
  var max = 0, total = 0, i;
  for (i = 0; i < n; i++) { if (points[i].requests > max) max = points[i].requests; total += points[i].requests + points[i].dumps; }
  var step = 1;
  while (max / step > 4) step = step * (step % 3 === 1 ? 2.5 : step % 5 === 0 ? 2 : 2);
  var raw = max <= 4 ? 1 : Math.pow(10, Math.floor(Math.log(max / 4) / Math.LN10));
  var m = max / 4 / raw;
  step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * raw;
  var top = Math.max(step * 4, 4);
  if (max <= 4) { step = 1; top = 4; }
  var pw = W - L - R, ph = H - T - B, slot = pw / Math.max(n, 1);
  var out = ['<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + e(ui.aria) + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">'];
  var t;
  for (t = 0; t <= 4; t++) {
    var y = T + ph - (ph * t) / 4;
    out.push('<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (W - R) + '" y2="' + y.toFixed(1) + '" class="grid-line' + (t === 0 ? ' axis' : '') + '"/>');
    out.push('<text x="' + (L - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" class="tick">' + fmt((top * t) / 4) + '</text>');
  }
  var labelEvery = Math.max(1, Math.ceil(n / 8));
  for (i = 0; i < n; i++) {
    var p = points[i];
    var x0 = L + slot * i;
    var bw = Math.max(2, slot * 0.66);
    var bx = x0 + (slot - bw) / 2;
    var hReq = (p.requests / top) * ph;
    var hDump = (p.dumps / top) * ph;
    var tip = p.label + " \u00B7 " + ui.req + " : " + fmt(p.requests) + " \u00B7 " + ui.dumps + " : " + fmt(p.dumps) + " \u00B7 " + ui.ids + " : " + fmt(p.identities);
    out.push('<g class="bar"><title>' + e(tip) + '</title><rect x="' + x0.toFixed(1) + '" y="' + T + '" width="' + slot.toFixed(1) + '" height="' + ph + '" class="hit"/>');
    if (p.requests > 0) out.push('<rect x="' + bx.toFixed(1) + '" y="' + (T + ph - Math.max(hReq, 1.5)).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(hReq, 1.5).toFixed(1) + '" class="s-req"/>');
    if (p.dumps > 0) out.push('<rect x="' + (bx + bw * 0.22).toFixed(1) + '" y="' + (T + ph - Math.max(hDump, 1.5)).toFixed(1) + '" width="' + (bw * 0.56).toFixed(1) + '" height="' + Math.max(hDump, 1.5).toFixed(1) + '" class="s-dump"/>');
    out.push('</g>');
    if (i % labelEvery === 0 || i === n - 1 && labelEvery === 1) out.push('<text x="' + (x0 + slot / 2).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" class="tick">' + e(p.tick) + '</text>');
  }
  if (total === 0) out.push('<text x="' + (L + pw / 2) + '" y="' + (T + ph / 2) + '" text-anchor="middle" class="empty">' + e(ui.empty) + '</text>');
  out.push('</svg>');
  return out.join("");
}
