import { levelById, LEVELS, nextLevel, stageUnlocked, userTarget } from '../core/levels.js';
import { reviewLevel, reviewPlan } from '../core/review.js';
import { S, save, memOnly, resetProgress } from '../core/storage.js';
import { esc } from '../core/utils.js';
import { STAGES } from '../data/stages.js';
import { newGame } from '../game/engine.js';
import { G, setGame } from '../game/state.js';
import { kbdHTML } from './keyboard-view.js';
import { view } from './state.js';

/* ---------- UI ---------- */
export var ui = document.getElementById('ui'),
  stage = document.getElementById('stage'),
  scan = document.getElementById('scan');
export var sel = 0,
  backAct = null,
  lastLevel = null;
export function btns() {
  return Array.prototype.slice.call(ui.querySelectorAll('.mbtn:not([disabled])'));
}
export function setSel(i, noScroll) {
  var b = btns();
  if (!b.length) return;
  sel = (i + b.length) % b.length;
  b.forEach(function (x, j) {
    x.classList.toggle('sel', j === sel);
  });
  if (!noScroll) b[sel].scrollIntoView({ block: 'nearest' });
}
export function moveRow(dir) {
  var b = btns();
  if (!b.length) return;
  var cur = b[sel].getBoundingClientRect(),
    best = -1,
    bd = 1e12;
  b.forEach(function (x, i) {
    var r = x.getBoundingClientRect(),
      dy = (r.top - cur.top) * dir;
    if (dy > 4) {
      var dx = Math.abs(r.left + r.width / 2 - (cur.left + cur.width / 2)),
        d = dy * 1000 + dx;
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
  });
  if (best >= 0) setSel(best);
  else setSel(dir > 0 ? 0 : b.length - 1);
}
export function showUI(html, back, defIdx) {
  ui.innerHTML = html;
  ui.classList.add('on');
  backAct = back || null;
  ui.scrollTop = 0;
  var b = btns(),
    d = -1;
  b.forEach(function (x, i) {
    if (x.classList.contains('def')) d = i;
  });
  setSel(d >= 0 ? d : defIdx || 0);
}
export function hideUI() {
  ui.classList.remove('on');
  ui.innerHTML = '';
  backAct = null;
}
export function warn() {
  return memOnly
    ? '<div class="note">This browser blocks local storage, so progress will not be saved.</div>'
    : '';
}
export function totalStars() {
  return Object.keys(S.stars).reduce(function (s, k) {
    return s + S.stars[k].stars;
  }, 0);
}
export function starsHTML(n, max) {
  var h = '';
  for (var i = 0; i < max; i++) h += i < n ? '★' : '<i>★</i>';
  return h;
}
export function reviewBtn() {
  var rp = reviewPlan();
  if (!rp.sessions)
    return '<button class="mbtn" disabled title="Play a level first">Review: play a level first</button>';
  if (!rp.seqs.length)
    return (
      '<button class="mbtn" disabled>Review: no mistakes in your last ' +
      rp.sessions +
      ' session' +
      (rp.sessions > 1 ? 's' : '') +
      '</button>'
    );
  return (
    '<button class="mbtn" data-a="review">Review mistakes (last ' +
    rp.sessions +
    ' session' +
    (rp.sessions > 1 ? 's' : '') +
    ')</button>'
  );
}
export function screenHome() {
  view.mode = 'menu';
  setGame(null);
  view.menuStage = nextLevel().stage;
  var nl = nextLevel();
  showUI(
    warn() +
      '<h1>Home Row <span>Defenders</span></h1><p class="sub">Type to defend the planets. ★ ' +
      totalStars() +
      ' / ' +
      LEVELS.length * 3 +
      '</p>' +
      '<div class="menu"><button class="mbtn main def" data-a="start" data-id="' +
      nl.id +
      '">Continue: ' +
      esc(nl.title) +
      '</button>' +
      '' +
      reviewBtn() +
      '<button class="mbtn" data-a="levels">Levels</button><button class="mbtn" data-a="stats">Stats and weak keys</button>' +
      '<button class="mbtn" data-a="scores">High scores</button><button class="mbtn" data-a="settings">Settings</button></div>' +
      '<p class="sub" style="margin-top:22px">Arrow keys + Enter, or the mouse. Esc pauses during a level.</p>',
  );
}
export function screenLevels() {
  view.mode = 'menu';
  var h =
    '<h2>Levels</h2><p class="sub" style="color:#9ad7ff">Your target: ' +
    userTarget() +
    ' WPM <span style="color:#7b8294">(average of your last ' +
    Math.max(1, (S.hist || []).length) +
    ' level attempts +5%; each level adds a little more speed as you go on)</span></p><p class="sub">Beat a stage\'s boss to open the next stage. Levels inside a stage are open.</p><div class="row" style="margin:0 0 10px"><button class="mbtn" data-a="home" data-back="1">← Back</button></div>';
  var rp = reviewPlan();
  h +=
    '<div class="stagebox"><h3>Practice</h3>' +
    (rp.seqs.length
      ? '<button class="mbtn lv" data-a="review"><span>Review: last ' +
        rp.sessions +
        ' session' +
        (rp.sessions > 1 ? 's' : '') +
        '</span><span class="st" style="color:#7b8294">' +
        rp.seqs.length +
        ' sequence' +
        (rp.seqs.length > 1 ? 's' : '') +
        '</span><span style="color:#7b8294">' +
        rp.target +
        ' WPM</span></button>'
      : '<button class="mbtn lv" disabled><span>Review</span><span class="st" style="color:#7b8294">' +
        (rp.sessions ? 'no mistakes lately' : 'play a level first') +
        '</span></button>') +
    '</div>';
  STAGES.forEach(function (st, si) {
    var open = stageUnlocked(si);
    h +=
      '<div class="stagebox' +
      (open ? '' : ' locked') +
      '"><h3>' +
      (si + 1) +
      '. ' +
      esc(st.name) +
      (open ? '' : ' - locked: beat the previous boss') +
      '</h3>';
    LEVELS.filter(function (l) {
      return l.stage === si;
    }).forEach(function (l) {
      var s = S.stars[l.id];
      h +=
        '<button class="mbtn lv' +
        (l.boss ? ' boss' : '') +
        '" ' +
        (open ? '' : 'disabled ') +
        'data-a="start" data-id="' +
        l.id +
        '"><span>' +
        esc(l.title) +
        '</span><span class="st">' +
        starsHTML(s ? s.stars : 0, 3) +
        '</span></button>';
    });
    h += '</div>';
  });
  showUI(h, 'home');
  var nl = nextLevel(),
    b = btns();
  for (var i = 0; i < b.length; i++)
    if (b[i].dataset.id === nl.id) {
      setSel(i);
      break;
    }
}
export function screenStats() {
  view.mode = 'menu';
  var chars = Object.keys(S.keys).map(function (c) {
    var s = S.keys[c];
    return {
      c: c,
      ms: s.tn >= 3 ? s.t / s.tn : null,
      er: s.n + s.e >= 5 ? s.e / (s.n + s.e) : null,
    };
  });
  var slow = chars
    .filter(function (x) {
      return x.ms !== null;
    })
    .sort(function (a, b) {
      return b.ms - a.ms;
    })
    .slice(0, 5);
  var errs = chars
    .filter(function (x) {
      return x.er !== null && x.er > 0;
    })
    .sort(function (a, b) {
      return b.er - a.er;
    })
    .slice(0, 5);
  var cap = function (c) {
    return '<span class="keycap">' + (c === ' ' ? 'space' : esc(c)) + '</span>';
  };
  showUI(
    '<h2>Stats and weak keys</h2><div class="row" style="margin:0 0 6px"><button class="mbtn def" data-a="home" data-back="1">← Back</button></div>' +
      '<div class="card">' +
      kbdHTML({ heat: true }) +
      '<p class="sub" style="margin:10px 0 0;font-size:13px">Green = fast and accurate, red = slow or error-prone, grey = not enough data. Hover a key for details.</p></div>' +
      (slow.length || errs.length
        ? ''
        : '<p class="sub" style="margin:0 0 8px">No data yet. Play a level and your slowest and most error-prone keys will show up here.</p>') +
      '<div class="card"><table><tr><th>Slowest keys</th><th></th><th>Most errors</th><th></th></tr>' +
      [0, 1, 2, 3, 4]
        .map(function (i) {
          return (
            '<tr><td>' +
            (slow[i] ? cap(slow[i].c) : '') +
            '</td><td>' +
            (slow[i] ? Math.round(slow[i].ms) + ' ms' : '') +
            '</td><td>' +
            (errs[i] ? cap(errs[i].c) : '') +
            '</td><td>' +
            (errs[i] ? (100 * errs[i].er).toFixed(1) + '%' : '') +
            '</td></tr>'
          );
        })
        .join('') +
      '</table></div>' +
      '<p class="sub">Your target pace: ' +
      userTarget() +
      ' WPM (average of your last ' +
      Math.max(1, (S.hist || []).length) +
      ' level attempts, +5%)</p>',
    'home',
  );
}
export function screenScores() {
  view.mode = 'menu';
  var rows = S.hs.length
    ? S.hs
        .map(function (h, i) {
          return (
            '<tr><td>' +
            (i + 1) +
            '</td><td>' +
            h.score +
            '</td><td>' +
            esc(h.level) +
            '</td><td>' +
            esc(h.stage) +
            '</td><td style="color:#ffd54a">' +
            starsHTML(h.stars, 3).replace(/<i>/g, '<i style="color:#3a3f4f;font-style:normal">') +
            '</td><td>' +
            h.date +
            '</td></tr>'
          );
        })
        .join('')
    : '<tr><td colspan="6" style="color:#7b8294">Clear a level to set a score.</td></tr>';
  showUI(
    '<h2>High scores</h2><div class="row" style="margin:0 0 6px"><button class="mbtn def" data-a="home" data-back="1">← Back</button></div><div class="card"><table><tr><th>#</th><th>Score</th><th>Level</th><th>Stage</th><th>Stars</th><th>Date</th></tr>' +
      rows +
      '</table></div>',
    'home',
  );
}
export function screenSettings() {
  view.mode = 'menu';
  showUI(
    '<h2>Settings</h2><div class="row" style="margin:0 0 6px"><button class="mbtn def" data-a="home" data-back="1">← Back</button></div>' +
      '<div class="setting"><div><b>Sound effects</b><p>Retro synth sounds made in the browser. Off by default.</p></div><button class="mbtn" data-a="sound">' +
      (S.settings.sound ? 'On' : 'Off') +
      '</button></div>' +
      '<div class="setting"><div><b>Screen effects</b><p>Screen shake and CRT scanlines.</p></div><button class="mbtn" data-a="fx">' +
      (S.settings.fx ? 'On' : 'Off') +
      '</button></div>' +
      '<div class="setting"><div><b>Reset all progress</b><p>Deletes stars, scores, stats and pace. Cannot be undone.</p></div><button class="mbtn" data-a="reset">Reset</button></div>',
    'home',
  );
}
export function screenPause() {
  view.mode = 'pause';
  showUI(
    '<h2>Paused</h2><p class="sub">' +
      esc(G.L.title) +
      '</p><div class="menu"><button class="mbtn main def" data-a="resume">Resume</button><button class="mbtn" data-a="restart">Restart level</button><button class="mbtn" data-a="levels">Levels</button><button class="mbtn" data-a="psound">Sound: ' +
      (S.settings.sound ? 'On' : 'Off') +
      '</button></div>',
    'resume',
  );
}
export function screenReviewResult() {
  var r = G.res;
  view.mode = 'menu';
  var h = r.win
    ? '<h1 style="color:#8bd5a0">Review complete</h1>'
    : '<h1 style="color:#f7768e">Overrun</h1><p class="sub">The shields are down. Slow down a little and keep accuracy up.</p>';
  h +=
    '<div class="big"><div>' +
    Math.round(r.wpm) +
    '<span>WPM while typing (target ' +
    G.target +
    ')</span></div><div>' +
    r.acc.toFixed(1) +
    '%<span>Accuracy</span></div><div>' +
    r.score +
    '<span>Score</span></div><div>' +
    r.maxCombo +
    '<span>Best combo</span></div></div>';
  h +=
    '<p class="sub">Practice run: no stars or high score. Your key stats and problem sequences were updated.</p>';
  var rp = reviewPlan();
  h +=
    '<div class="menu">' +
    (rp.seqs.length
      ? '<button class="mbtn main def" data-a="retry">Review again (new mix)</button><button class="mbtn" data-a="home">Home</button>'
      : '<button class="mbtn main def" data-a="home">Home</button><p class="sub">No mistakes in your recent sessions. Nothing left to review.</p>') +
    '</div>';
  showUI(h, 'home');
}
export function screenResult() {
  if (G.L.review) return screenReviewResult();
  var r = G.res,
    L = G.L,
    nxt = LEVELS[L.idx + 1],
    canNext = r.win && nxt && stageUnlocked(nxt.stage);
  view.mode = 'menu';
  var h = r.win
    ? '<h1 style="color:#8bd5a0">' +
      (L.boss ? 'Boss defeated' : 'Wave cleared') +
      '</h1><div class="stars">' +
      starsHTML(r.stars, 3) +
      '</div>' +
      (r.stars === 0
        ? '<p class="sub">Cleared, but accuracy was under 90%. Aim for 90% for a star.</p>'
        : '')
    : '<h1 style="color:#f7768e">Overrun</h1><p class="sub">The shields are down. Slow down a little and keep accuracy up.</p>';
  h +=
    '<div class="big"><div>' +
    Math.round(r.wpm) +
    '<span>WPM while typing (target ' +
    G.target +
    ')</span></div><div>' +
    r.acc.toFixed(1) +
    '%<span>Accuracy</span></div><div>' +
    r.score +
    '<span>Score</span></div><div>' +
    r.maxCombo +
    '<span>Best combo</span></div></div>';
  if (r.win && r.newBest) h += '<p class="sub" style="color:#ffd54a">New best for this level.</p>';
  h += '<div class="menu">';
  if (canNext)
    h +=
      '<button class="mbtn main def" data-a="start" data-id="' +
      nxt.id +
      '">Next: ' +
      esc(nxt.title) +
      '</button><button class="mbtn" data-a="retry">Retry (adds your problem sequences)</button>';
  else
    h +=
      '<button class="mbtn main def" data-a="retry">Retry (adds your problem sequences)</button>';
  if (r.win && nxt && !canNext) h += '<p class="sub">Next stage is locked.</p>';
  h +=
    '<button class="mbtn" data-a="levels">Levels</button><button class="mbtn" data-a="home">Home</button></div>';
  showUI(h, 'levels');
}
export function startLevel(L, retry) {
  lastLevel = L;
  hideUI();
  newGame(L, retry);
  view.mode = 'play';
}
export function startReview() {
  var L = reviewLevel();
  lastLevel = L;
  hideUI();
  newGame(L, false);
  view.mode = 'play';
}
export function act(a, el) {
  if (a === 'review') {
    startReview();
    return;
  }
  if (a === 'start') startLevel(levelById(el.dataset.id), false);
  else if (a === 'retry') {
    if (lastLevel && lastLevel.review) startReview();
    else startLevel(lastLevel, true);
  } else if (a === 'restart') {
    if (lastLevel && lastLevel.review) startReview();
    else startLevel(lastLevel, false);
  } else if (a === 'resume') {
    hideUI();
    view.mode = 'play';
  } else if (a === 'home') screenHome();
  else if (a === 'levels') {
    setGame(null);
    screenLevels();
  } else if (a === 'stats') screenStats();
  else if (a === 'scores') screenScores();
  else if (a === 'settings') screenSettings();
  else if (a === 'sound') {
    S.settings.sound = !S.settings.sound;
    save();
    screenSettings();
    setSel(1);
  } else if (a === 'psound') {
    S.settings.sound = !S.settings.sound;
    save();
    screenPause();
    setSel(3);
  } else if (a === 'fx') {
    S.settings.fx = !S.settings.fx;
    save();
    applyFx();
    screenSettings();
    setSel(2);
  } else if (a === 'reset') {
    if (confirm('Delete all progress and stats? This cannot be undone.')) {
      resetProgress();
      screenSettings();
    }
  }
}
export function applyFx() {
  scan.classList.toggle('off', !S.settings.fx);
}
