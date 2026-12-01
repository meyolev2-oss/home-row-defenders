import { WORDS } from '../data/content.js';
import { S } from './storage.js';
import { rnd, pick, pickN } from './utils.js';

/* ---------- text generators ---------- */
export var VOW = 'aeiouy';
export function lowerOf(allowed) {
  return allowed.match(/[a-z]/g) || [];
}
export function digitsOf(allowed) {
  return allowed.match(/[0-9]/g) || [];
}
export function makeWord(letters, len, focus) {
  var v = letters.filter(function (c) {
      return VOW.indexOf(c) >= 0;
    }),
    c = letters.filter(function (c) {
      return VOW.indexOf(c) < 0;
    });
  var w = [],
    useV = Math.random() < 0.5;
  for (var i = 0; i < len; i++) {
    var pool = useV ? v : c;
    if (!pool.length) pool = letters;
    w.push(pick(pool));
    useV = !useV;
  }
  if (focus) w[rnd(len)] = focus;
  return w.join('');
}
export var PAIR = { '(': ')', '[': ']', '{': '}', '<': '>', '"': '"', "'": "'" };
export var CLOSE = { ')': '(', ']': '[', '}': '{', '>': '<' };
export function makeToken(f, allowed) {
  var Lw = lowerOf(allowed),
    noL = !Lw.length;
  if (/[a-z]/.test(f)) return makeWord(Lw, 2 + rnd(4), f);
  if (/[A-Z]/.test(f)) return noL ? f + f : f + makeWord(Lw, 1 + rnd(4));
  if (/[0-9]/.test(f)) {
    var D = digitsOf(allowed),
      n = 2 + rnd(3),
      a = [];
    for (var i = 0; i < n; i++) a.push(pick(D));
    a[rnd(n)] = f;
    return a.join('');
  }
  if (noL) return PAIR[f] ? f + PAIR[f] : CLOSE[f] ? CLOSE[f] + f : f + f;
  var w = function () {
    return makeWord(Lw, 1 + rnd(3));
  };
  if (PAIR[f]) return f + w() + PAIR[f];
  if (CLOSE[f]) return CLOSE[f] + w() + f;
  if ('.,;:?!'.indexOf(f) >= 0) return w() + f;
  var r = rnd(3);
  return r === 0 ? w() + f + w() : r === 1 ? f + w() : w() + f;
}
export function genFocusTokens(focus, allowed, n) {
  var t = [];
  for (var i = 0; i < n; i++) t.push(makeToken(focus[i % focus.length], allowed));
  return t;
}
export function genDrill(focus, allowed, n) {
  var extra = lowerOf(allowed)
    .concat(digitsOf(allowed))
    .filter(function (c) {
      return focus.indexOf(c) < 0;
    });
  var t = [];
  for (var i = 0; i < n; i++) {
    var len = 2 + rnd(3),
      s = [];
    for (var j = 0; j < len; j++) s.push(pick(focus));
    s[0] = focus[i % focus.length];
    if (extra.length && len > 2 && Math.random() < 0.25) s[len - 1] = pick(extra);
    t.push(s.join(''));
  }
  return t;
}
export function pickWords(allowed, n) {
  var set = {};
  lowerOf(allowed).forEach(function (c) {
    set[c] = 1;
  });
  var list = WORDS.filter(function (w) {
    for (var i = 0; i < w.length; i++) if (!set[w[i]]) return false;
    return true;
  });
  var out = pickN(list, n),
    lw = lowerOf(allowed);
  while (list.length >= 8 && out.length < n && out.length < n)
    out = out.concat(pickN(list, Math.min(list.length, n - out.length)));
  while (out.length < Math.min(n, 8) && lw.length) out.push(makeWord(lw, 3 + rnd(3)));
  return out;
}
export function wordsAvailable(allowed) {
  return pickWords(allowed, 50).length;
}

export var GRAM_ON = 0.15;
export function problemGrams(allowed) {
  return Object.keys(S.grams)
    .filter(function (g) {
      return (
        S.grams[g] >= GRAM_ON &&
        g.split('').every(function (c) {
          return allowed.indexOf(c) >= 0;
        })
      );
    })
    .sort(function (a, b) {
      return S.grams[b] - S.grams[a];
    });
}
export function problemToken(g, allowed) {
  var c = WORDS.filter(function (w) {
    return (
      w.indexOf(g) >= 0 &&
      w.split('').every(function (ch) {
        return allowed.indexOf(ch) >= 0;
      })
    );
  });
  return c.length ? pick(c) : g + g;
}
export function mixProblems(text, allowed) {
  var gs = problemGrams(allowed);
  if (!gs.length) return { text: text, used: [] };
  var toks = text.split(' '),
    k = Math.max(1, Math.round(toks.length / 3)),
    used = [],
    pool = gs.slice(0, 12);
  var slots = pickN(
    toks.map(function (_, i) {
      return i;
    }),
    Math.min(k, toks.length),
  );
  slots.forEach(function (si, j) {
    var g = pool[j % pool.length];
    toks[si] = problemToken(g, allowed);
    if (used.indexOf(g) < 0) used.push(g);
  });
  return { text: toks.join(' '), used: used.slice(0, 6) };
}
