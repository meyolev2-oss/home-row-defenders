import { nextLevel } from './levels.js';
import { S } from './storage.js';
import { shuffle } from './utils.js';

export var REVIEW_W = [1, 0.85, 0.7, 0.55, 0.4];
export function reviewPlan() {
  var ss = S.sess || [],
    sc = {},
    n = ss.length;
  ss.forEach(function (x, i) {
    var w = REVIEW_W[n - 1 - i];
    Object.keys(x.f || {}).forEach(function (k) {
      sc[k] = (sc[k] || 0) + w * x.f[k];
    });
  });
  var ranked = Object.keys(sc).sort(function (a, b) {
    return sc[b] - sc[a] || b.length - a.length;
  });
  var chosen = [];
  ranked.forEach(function (q) {
    if (chosen.length >= 24) return;
    for (var i = 0; i < chosen.length; i++)
      if (chosen[i].indexOf(q) >= 0 || q.indexOf(chosen[i]) >= 0) return;
    chosen.push(q);
  });
  var ws = ss
    .map(function (x) {
      return x.wpm;
    })
    .filter(function (w) {
      return w > 0;
    });
  var avg = ws.length
    ? ws.reduce(function (a, b) {
        return a + b;
      }, 0) / ws.length
    : null;
  var target = avg === null ? 15 : Math.max(10, Math.min(80, Math.round(avg) - 5));
  var rep = function (q) {
    var r = q.length <= 2 ? 3 : 2,
      o = [];
    for (var i = 0; i < r; i++) o.push(q);
    return o.join(' ');
  };
  var toks = [];
  if (chosen.length) {
    if (chosen.length <= 12) {
      for (var i = 0; i < 12; i++) toks.push(rep(chosen[i % chosen.length]));
    } else {
      for (var j = 0; j < chosen.length; j += 2)
        toks.push(chosen[j] + (chosen[j + 1] ? ' ' + chosen[j + 1] : ''));
    }
    toks = shuffle(toks);
  }
  return { sessions: n, seqs: chosen, toks: toks, target: target };
}
export function reviewLevel() {
  return {
    id: 'review',
    title: 'Review mistakes',
    review: true,
    stage: nextLevel().stage,
    idx: 0,
    type: 'review',
    allowed: 'abcdefghijklmnopqrstuvwxyz;',
  };
}
