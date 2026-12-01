import { beep } from '../audio.js';
import { bossText, levelTokens, targetOf } from '../core/levels.js';
import { mixProblems } from '../core/generators.js';
import { recPair } from '../core/finger.js';
import { reviewPlan } from '../core/review.js';
import { S, save } from '../core/storage.js';
import { recordGramsText, recKey } from '../core/tracking.js';
import { rnd, localDate } from '../core/utils.js';
import { STAGES } from '../data/stages.js';
import { G, setGame } from './state.js';

/* ---------- engine ---------- */
export var BAR_H = 64,
  LAND_Y = 520,
  BOSS_Y0 = 104,
  BOSS_Y1 = 290,
  SPAWN_BOOST = 1.25;
export function mergeSpaces(toks) {
  var out = [],
    i = 0;
  while (i < toks.length) {
    if (i + 1 < toks.length && Math.random() < 0.35 && toks[i].length + toks[i + 1].length <= 11) {
      out.push(toks[i] + ' ' + toks[i + 1]);
      i += 2;
    } else {
      out.push(toks[i]);
      i++;
    }
  }
  return out;
}
export function newGame(L, retry) {
  var rv = L.review ? reviewPlan() : null;
  var target = rv ? rv.target : targetOf(L),
    cps = (target * 5) / 60,
    scps = cps * SPAWN_BOOST,
    toks,
    probs = [];
  if (rv) {
    toks = rv.toks;
    probs = rv.seqs;
  } else if (L.boss) toks = [bossText(L)];
  else toks = levelTokens(L, scps * 85);
  if (retry && !rv) {
    var mx = mixProblems(toks.join(' '), L.allowed);
    if (mx.used.length) {
      toks = L.boss ? [mx.text] : mx.text.split(' ');
      probs = mx.used;
    }
  }
  if (!L.boss && !rv) toks = mergeSpaces(toks);
  var total = toks.reduce(function (s, t) {
      return s + t.length + 1;
    }, 0),
    avg = total / toks.length;
  setGame({
    L: L,
    target: target,
    cps: cps,
    scps: scps,
    toks: toks,
    next: 0,
    aliens: [],
    spawnT: 0.8,
    shields: 5,
    lost: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    ok: 0,
    err: 0,
    start: null,
    last: null,
    lastOk: false,
    t: 0,
    state: 'ready',
    readyT: 2.4,
    power: { dbl: 0 },
    toast: null,
    probs: probs,
    goldenIn: 4 + rnd(4),
    vy: (LAND_Y - BAR_H + 34) / ((4.5 * (avg + 1)) / cps),
    bossT: (1.8 * toks[0].length) / cps,
    bossAge: 0,
    lastLane: -1,
    lane2: -1,
    fails: {},
    over: false,
    won: false,
    res: null,
    fx: [],
    beams: [],
    shake: 0,
    flash: 0,
    kills: 0,
    active: 0,
    timed: 0,
  });
  if (L.boss) {
    G.next = 1;
    G.spawnT = 1e9;
    G.aliens.push({
      text: toks[0],
      typed: 0,
      x: 480,
      y: BOSS_Y0,
      golden: false,
      boss: true,
      errAt: [],
      hit: 0,
      spr: 2,
      w: 0,
    });
  }
  return G;
}
export function spawnAlien(g) {
  var tx = g.toks[g.next++],
    lane;
  do {
    lane = rnd(8);
  } while (lane === g.lastLane || lane === g.lane2);
  g.lane2 = g.lastLane;
  g.lastLane = lane;
  var golden = false;
  if (--g.goldenIn <= 0) {
    golden = true;
    g.goldenIn = 5 + rnd(4);
  }
  g.aliens.push({
    text: tx,
    typed: 0,
    x: 110 + lane * (740 / 7),
    y: BAR_H - 34,
    golden: golden,
    boss: false,
    errAt: [],
    hit: 0,
    spr: rnd(3),
    w: 0,
  });
  g.spawnT = (tx.length + 1) / g.scps;
}
export function burst(g, x, y, n, col) {
  for (var i = 0; i < n; i++) {
    var a = Math.random() * 6.283,
      s = 40 + Math.random() * 180;
    g.fx.push({
      x: x,
      y: y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.5 + Math.random() * 0.5,
      max: 1,
      col: col,
    });
  }
}
export function endGame(win) {
  var g = G;
  if (g.over) return;
  g.over = true;
  g.won = win;
  g.aliens.forEach(function (a) {
    if (a.typed > 0) recordGramsText(a.text, a.errAt, a.typed, a.skip);
  });
  var tot = g.ok + g.err,
    acc = tot ? (100 * g.ok) / tot : 100,
    el = g.start === null ? 0 : Math.max(g.t - g.start, 0.5),
    wpm = g.active > 0 ? g.timed / 5 / (g.active / 60) : 0;
  var stars = win ? (acc >= 98 ? 3 : acc >= 95 ? 2 : acc >= 90 ? 1 : 0) : 0;
  g.res = {
    win: win,
    acc: acc,
    wpm: wpm,
    stars: stars,
    score: g.score,
    maxCombo: g.maxCombo,
    lost: g.lost,
    time: el,
    newBest: false,
  };
  if (g.ok + g.err > 0) {
    var fk = Object.keys(g.fails)
        .sort(function (a, b) {
          return g.fails[b] - g.fails[a];
        })
        .slice(0, 40),
      fo = {};
    fk.forEach(function (k) {
      fo[k] = g.fails[k];
    });
    S.sess.push({ wpm: Math.round(wpm), f: fo });
    S.sess = S.sess.slice(-5);
  }
  if (!g.L.review && wpm > 0 && g.ok >= 20) {
    S.hist.push(Math.round(wpm * acc) / 100);
    S.hist = S.hist.slice(-10);
  }
  if (g.L.review) {
    /* practice only: no stars, scores or pace change */
  } else if (win) {
    var prev = S.stars[g.L.id];
    g.res.newBest = !prev || stars > prev.stars;
    S.stars[g.L.id] = {
      stars: Math.max(stars, prev ? prev.stars : 0),
      acc: Math.max(acc, prev ? prev.acc : 0),
      score: Math.max(g.score, prev ? prev.score : 0),
    };
    S.hs.push({
      score: g.score,
      level: g.L.title,
      stage: STAGES[g.L.stage].name,
      stars: stars,
      date: localDate(),
    });
    S.hs.sort(function (a, b) {
      return b.score - a.score;
    });
    S.hs = S.hs.slice(0, 10);
  }
  save();
  beep(win ? 880 : 110, win ? 0.4 : 0.5, win ? 'square' : 'sawtooth', 0.05, win ? 1760 : 50);
}
export function kill(g, a) {
  var mult = Math.min(8, 1 + Math.floor(g.combo / 10)) * (g.power.dbl > 0 ? 2 : 1);
  g.score += 20 * a.text.length * mult;
  g.kills++;
  recordGramsText(a.text, a.errAt, a.text.length, a.skip);
  burst(g, a.x, a.y, a.boss ? 60 : 16, a.golden ? '#ffd54a' : '#ffffff');
  g.shake = Math.max(g.shake, a.boss ? 0.6 : 0.12);
  beep(220, 0.18, 'sawtooth', 0.05, 60);
  if (a.golden) {
    g.shields = Math.min(5, g.shields + 2);
    g.toast = { text: 'SHIELDS REPAIRED', t: 1.6 };
    beep(660, 0.3, 'triangle', 0.05, 1320);
  }
  g.aliens.shift();
  g.aliens.sort(function (x, y) {
    return y.y - x.y;
  });
}
export function press(ch) {
  var g = G;
  if (!g || g.over || g.state !== 'play') return;
  var a = g.aliens[0];
  if (!a) return;
  var exp = a.text[a.typed],
    dt = g.lastOk && g.last !== null ? (g.t - g.last) * 1000 : null;
  if (g.start === null) g.start = g.t;
  if (ch === exp) {
    recKey(exp, true, dt);
    if (dt !== null && a.typed > 0) recPair(a.text[a.typed - 1] + exp, dt);
    if (dt !== null && dt <= 1500) {
      g.active += dt / 1000;
      g.timed++;
    }
    g.ok++;
    g.combo++;
    g.maxCombo = Math.max(g.maxCombo, g.combo);
    g.last = g.t;
    g.lastOk = true;
    var mult = Math.min(8, 1 + Math.floor(g.combo / 10)) * (g.power.dbl > 0 ? 2 : 1);
    g.score += 10 * mult;
    a.typed++;
    a.hit = 0.12;
    g.beams.push({ x: g.shipX || 480, tx: a.x, ty: a.y + 20, t: 0.12 });
    beep(520 + Math.min(g.combo, 30) * 12, 0.05, 'square', 0.03);
    if (a.typed >= a.text.length) {
      kill(g, a);
    }
  } else {
    recKey(exp, false, null);
    a.errAt[a.typed] = true;
    g.err++;
    g.combo = 0;
    g.last = g.t;
    g.lastOk = false;
    g.flash = 0.15;
    g.strikes = (g.strikes || 0) + 1;
    if (g.strikes >= 3) {
      g.strikes = 0;
      g.shields = Math.max(0, g.shields - 1);
      g.lost++;
      g.shake = 0.3;
      g.flash = 0.3;
      g.toast = { text: '3 MISTAKES: SHIELD LOST', t: 1.4 };
      beep(90, 0.3, 'sawtooth', 0.06, 40);
    } else beep(110, 0.12, 'sawtooth', 0.05);
  }
}
export function switchTarget() {
  var g = G;
  if (!g || g.over || g.state !== 'play' || g.aliens.length < 2) return;
  var all = g.aliens.slice().sort(function (a, b) {
    return b.y - a.y;
  });
  var nx = all[(all.indexOf(g.aliens[0]) + 1) % all.length];
  g.aliens.splice(g.aliens.indexOf(nx), 1);
  g.aliens.unshift(nx);
  beep(660, 0.04, 'triangle', 0.03);
}
export function tick(dt) {
  var g = G;
  if (!g) return;
  g.t += dt;
  g.fx = g.fx.filter(function (p) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.98;
    p.vy *= 0.98;
    return p.life > 0;
  });
  g.beams = g.beams.filter(function (b) {
    b.t -= dt;
    return b.t > 0;
  });
  g.shake = Math.max(0, g.shake - dt);
  g.flash = Math.max(0, g.flash - dt);
  if (g.toast) {
    g.toast.t -= dt;
    if (g.toast.t <= 0) g.toast = null;
  }
  g.aliens.forEach(function (a) {
    a.hit = Math.max(0, a.hit - dt);
  });
  if (g.over) return;
  if (g.state === 'ready') {
    g.readyT -= dt;
    if (g.readyT <= 0) g.state = 'play';
    return;
  }
  var ds = dt;
  if (g.power.dbl > 0) g.power.dbl -= dt;
  var tgt = g.aliens[0];
  if (tgt) g.shipX = (g.shipX || 480) + (tgt.x - (g.shipX || 480)) * Math.min(1, dt * 8);
  g.runT = (g.runT || 0) + ds;
  if (g.next < g.toks.length) {
    g.spawnT -= ds;
    if (g.spawnT <= 0) spawnAlien(g);
  }
  g.aliens.forEach(function (a) {
    if (a.boss) {
      g.bossAge += ds;
      a.y = BOSS_Y0 + (BOSS_Y1 - BOSS_Y0) * Math.min(1, g.bossAge / g.bossT);
    } else a.y += g.vy * ds;
  });
  for (var li = 0; li < g.aliens.length; li++) {
    var a = g.aliens[li];
    if (!(a.boss ? a.y >= BOSS_Y1 && g.bossAge >= g.bossT : a.y >= LAND_Y)) continue;
    g.aliens.splice(li, 1);
    li--;
    recordGramsText(a.text, a.errAt, a.typed, a.skip);
    if (a.boss) {
      g.shields = 0;
    } else {
      g.shields--;
      g.lost++;
    }
    g.combo = 0;
    g.shake = 0.35;
    g.flash = 0.3;
    burst(g, a.x, LAND_Y, 20, '#f7768e');
    beep(90, 0.3, 'sawtooth', 0.06, 40);
  }
  if (g.shields <= 0) {
    endGame(false);
    return;
  }
  if (g.next >= g.toks.length && g.aliens.length === 0) endGame(true);
}
