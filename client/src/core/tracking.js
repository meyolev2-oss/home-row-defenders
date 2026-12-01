import { G } from '../game/state.js';
import { S } from './storage.js';

/* ---------- problem-sequence tracking ---------- */
export function recordGramsText(text, errAt, upto, skip) {
  var g = S.grams;
  for (var n = 2; n <= 4; n++)
    for (var i = 0; i + n <= upto; i++) {
      var s = text.substr(i, n);
      if (s.indexOf(' ') >= 0) continue;
      var fail = false,
        sk = false;
      for (var j = i; j < i + n; j++) {
        if (errAt[j]) fail = true;
        if (skip && skip[j]) sk = true;
      }
      if (sk) continue;
      var p = g[s];
      if (fail) {
        g[s] = Math.min(1, (p || 0) * 0.8 + 0.35);
        if (G && G.fails) G.fails[s] = (G.fails[s] || 0) + 1;
      } else if (p !== undefined) {
        p *= 0.6;
        if (p < 0.05) delete g[s];
        else g[s] = p;
      }
    }
  var ks = Object.keys(g);
  if (ks.length > 300)
    ks.sort(function (a, b) {
      return g[b] - g[a];
    })
      .slice(300)
      .forEach(function (k) {
        delete g[k];
      });
}
export function recKey(ch, ok, dt) {
  var k = S.keys[ch] || (S.keys[ch] = { n: 0, e: 0, t: 0, tn: 0 });
  if (ok) {
    k.n++;
    if (dt !== null) {
      k.t += Math.min(dt, 2000);
      k.tn++;
    }
  } else k.e++;
}
