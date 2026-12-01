import { S } from './storage.js';
import { clamp } from './utils.js';

export function keyScore(st) {
  if (!st || st.n + st.e < 5 || st.tn < 3) return null;
  var er = st.e / (st.n + st.e),
    ms = st.t / st.tn;
  return 0.55 * clamp(er / 0.12, 0, 1) + 0.45 * clamp((ms - 180) / 520, 0, 1);
}
export function heatFor(k) {
  var chars = k.mod ? (k.id === 'Space' ? [' '] : []) : [k.b, k.s];
  var a = { n: 0, e: 0, t: 0, tn: 0 };
  chars.forEach(function (c) {
    var s = S.keys[c];
    if (s) {
      a.n += s.n;
      a.e += s.e;
      a.t += s.t;
      a.tn += s.tn;
    }
  });
  return a;
}
