/* ---------- helpers ---------- */
export var $ = function (s, r) {
  return (r || document).querySelector(s);
};
export var esc = function (s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};
export function rnd(n) {
  return Math.floor(Math.random() * n);
}
export function pick(a) {
  return a[rnd(a.length)];
}
export function shuffle(a) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = rnd(i + 1),
      t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}
export function pickN(a, n) {
  return shuffle(a).slice(0, n);
}
export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}
export function localDate() {
  var d = new Date();
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}
