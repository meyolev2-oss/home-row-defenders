import { CHAR2KEY } from '../data/keyboard.js';
import { WORDS } from '../data/content.js';
import { genDrill } from './generators.js';
import { S } from './storage.js';
import { pick, rnd } from './utils.js';

/* ---------- finger pair tokens ---------- */
export function fingerOf(c) {
  var m = CHAR2KEY[c];
  return m && !m.shift && c !== ' ' ? m.f : null;
}
export function recPair(p, dt) {
  var s = S.pairs[p] || (S.pairs[p] = { n: 0, t: 0 });
  s.n++;
  s.t += Math.min(dt, 2000);
}
export function slowPairs(A, n) {
  var set = {};
  A.forEach(function (c) {
    set[c] = 1;
  });
  return Object.keys(S.pairs)
    .filter(function (p) {
      return p.length === 2 && set[p[0]] && set[p[1]] && S.pairs[p].n >= 3;
    })
    .sort(function (a, b) {
      return S.pairs[b].t / S.pairs[b].n - S.pairs[a].t / S.pairs[a].n;
    })
    .slice(0, n);
}
export function fingerTokens(allowed, count) {
  var A = allowed.split('').filter(function (c) {
      return fingerOf(c);
    }),
    alt = [],
    same = [],
    sh = [];
  A.forEach(function (a) {
    A.forEach(function (b) {
      if (a === b) return;
      var fa = fingerOf(a),
        fb = fingerOf(b);
      if (fa.charAt(0) !== fb.charAt(0)) alt.push([a, b]);
      else if (fa === fb) same.push([a, b]);
      else sh.push([a, b]);
    });
  });
  var lists = { alt: alt, same: same, sh: sh };
  function chain(type, len) {
    var list = lists[type];
    if (!list.length) return null;
    var p = pick(list),
      s = p[0] + p[1];
    while (s.length < len) {
      var last = s.charAt(s.length - 1),
        nx = list.filter(function (q) {
          return q[0] === last;
        });
      if (!nx.length) break;
      s += pick(nx)[1];
    }
    return s;
  }
  var altWords = WORDS.filter(function (w) {
    if (w.length < 3) return false;
    var ok = 0;
    for (var i = 0; i < w.length; i++) {
      if (A.indexOf(w[i]) < 0) return false;
      if (i && fingerOf(w[i]).charAt(0) !== fingerOf(w[i - 1]).charAt(0)) ok++;
    }
    return ok / (w.length - 1) >= 0.6;
  });
  var sp = slowPairs(A, 8),
    cats = ['alt', 'same', 'sh', 'slow'],
    toks = [],
    i = 0;
  while (toks.length < count && i < count * 6) {
    var c = cats[i % 4],
      tok = null;
    i++;
    if (c === 'slow') {
      if (sp.length) {
        var q = pick(sp);
        tok = q + q;
      } else c = pick(['alt', 'same', 'sh']);
    }
    if (!tok && c === 'alt' && altWords.length && Math.random() < 0.4) tok = pick(altWords);
    if (!tok) tok = chain(c, 3 + rnd(3));
    if (tok) toks.push(tok);
  }
  while (toks.length < count) toks.push(genDrill(A, allowed, 1)[0]);
  return toks;
}
