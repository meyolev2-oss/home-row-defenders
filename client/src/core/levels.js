import { SENT, CODE } from '../data/content.js';
import { STAGES } from '../data/stages.js';
import { fingerTokens } from './finger.js';
import { genDrill, genFocusTokens, pickWords, wordsAvailable } from './generators.js';
import { S } from './storage.js';
import { shuffle, pickN } from './utils.js';

/* ---------- levels ---------- */
export var LEVELS = [],
  learnedS = '';
STAGES.forEach(function (st, si) {
  var n = 0;
  function add(o) {
    o.id = 'g' + si + '-' + n++;
    o.idx = LEVELS.length;
    o.stage = si;
    o.allowed = learnedS;
    LEVELS.push(o);
  }
  st.groups.forEach(function (g) {
    learnedS += g.join('');
    var t =
      g.length > 6
        ? g[0] === g[0].toUpperCase() && /[A-Z]/.test(g[0])
          ? 'Capitals ' + g[0] + '-' + g[g.length - 1]
          : g.join(' ')
        : g.join(' ');
    add({ title: t + ' · drill', type: 'drill', focus: g });
    add({ title: t + ' · mixed', type: 'fake', focus: g });
  });
  if (st.words) add({ title: 'Word wave', type: 'words' });
  add({ title: 'Finger training', type: 'fingers' });
  add({ title: 'Boss: ' + st.name + ' guardian', type: 'boss', boss: true });
});
export function stageBoss(si) {
  return LEVELS.filter(function (l) {
    return l.stage === si && l.boss;
  })[0];
}
export function stageUnlocked(si) {
  return si === 0 || !!S.stars[stageBoss(si - 1).id];
}
export function courseTarget(L) {
  return Math.round(15 + (65 * L.idx) / (LEVELS.length - 1));
}
/* personal target: average net WPM (WPM x accuracy) of last 10 level attempts (wins and losses, 20+ correct keys, not Review), +5%; level target = this + 0.44 per level, 15..100 */
export function userTarget() {
  /* base target; level target adds GROWTH per level */
  var h = S.hist || [];
  if (!h.length) return 15;
  var avg =
    h.reduce(function (a, b) {
      return a + b;
    }, 0) / h.length;
  return Math.max(15, Math.min(100, Math.round(avg * 1.05)));
}
export var GROWTH = 0.44; /* extra WPM per level on top of the personal target (about half of the old 15..80 climb) */
export function targetOf(L) {
  return Math.max(15, Math.min(100, Math.round(userTarget() + GROWTH * L.idx)));
}
export function levelById(id) {
  return LEVELS.filter(function (l) {
    return l.id === id;
  })[0];
}

export var BOSS_TIERS = [[], [], ['low'], ['low', 'num'], ['low', 'num', 'punct']];
export function bossText(L) {
  var foc = [];
  LEVELS.forEach(function (x) {
    if (x.idx < L.idx && x.type === 'drill') foc = foc.concat(x.focus);
  });
  var al = L.allowed,
    p = [genFocusTokens(shuffle(foc), al, 10).join(' ')],
    sp = [],
    cp = [];
  if (wordsAvailable(al) >= 10) p.push(pickWords(al, L.stage < 2 ? 24 : 14).join(' '));
  BOSS_TIERS[L.stage].forEach(function (k) {
    sp = sp.concat(SENT[k]);
  });
  if (L.stage === 4)
    ['t1', 't2'].forEach(function (k) {
      cp = cp.concat(CODE[k]);
    });
  if (sp.length) p.push(pickN(sp, 2).join(' '));
  if (cp.length) p.push(pickN(cp, 2).join(' '));
  var t = p.join(' ');
  while (t.length < 240) t += ' ' + genFocusTokens(shuffle(foc), al, 1)[0];
  return t;
}
export function levelTokens(L, C) {
  var al = L.allowed,
    buf = [],
    toks = [],
    tot = 0;
  function batch() {
    if (L.type === 'drill') return genDrill(L.focus, al, 24);
    if (L.type === 'fake') return genFocusTokens(shuffle(L.focus), al, 24);
    if (L.type === 'words') return pickWords(al, 40);
    return fingerTokens(al, 24);
  }
  var guard = 0;
  while ((tot < C || toks.length < 12) && toks.length < 400 && guard++ < 4000) {
    if (!buf.length) buf = batch();
    var t = buf.shift();
    if (!t || t.length > 10) continue;
    toks.push(t);
    tot += t.length + 1;
  }
  return toks;
}
/* First open level without stars, else the last level. */
export function nextLevel() {
  for (var i = 0; i < LEVELS.length; i++) {
    var l = LEVELS[i];
    if (stageUnlocked(l.stage) && !S.stars[l.id]) return l;
  }
  return LEVELS[LEVELS.length - 1];
}
