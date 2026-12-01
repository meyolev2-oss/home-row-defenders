import { fingerTokens } from './core/finger.js';
import {
  bossText,
  courseTarget,
  LEVELS,
  levelTokens,
  nextLevel,
  stageUnlocked,
  targetOf,
  userTarget,
} from './core/levels.js';
import { reviewLevel, reviewPlan } from './core/review.js';
import { S } from './core/storage.js';
import { STAGES } from './data/stages.js';
import { newGame, press, switchTarget, tick } from './game/engine.js';
import { G } from './game/state.js';
import { advanceBackground, draw } from './render/draw.js';
import {
  applyFx,
  screenHome,
  screenLevels,
  screenPause,
  screenResult,
  screenScores,
  screenSettings,
  screenStats,
  stage,
  startReview,
} from './ui/screens.js';
import { view } from './ui/state.js';

import './ui/input.js';
/* ---------- loop ---------- */
var lastT = 0;
function frame(ts) {
  var dt = Math.min(0.05, (ts - lastT) / 1000 || 0);
  lastT = ts;
  advanceBackground(dt);
  if (view.mode === 'play' && G) {
    tick(dt);
    if (G.over && view.mode === 'play') {
      view.mode = 'menu';
      setTimeout(
        function () {
          if (G && G.over) screenResult();
        },
        G.won ? 900 : 700,
      );
    }
  } else if (G && view.mode !== 'pause') tick(dt);
  draw();
  requestAnimationFrame(frame);
}
function fit() {
  var s = Math.min(window.innerWidth / 960, window.innerHeight / 640);
  stage.style.transform = 'scale(' + s + ')';
}
window.addEventListener('resize', fit);
fit();
applyFx();

window.KI = {
  userTarget: userTarget,
  courseTarget: courseTarget,
  reviewPlan: reviewPlan,
  reviewLevel: reviewLevel,
  startReview: startReview,
  switchTarget: switchTarget,
  LEVELS: LEVELS,
  STAGES: STAGES,
  newGame: newGame,
  tick: tick,
  press: press,
  getG: function () {
    return G;
  },
  S: function () {
    return S;
  },
  levelTokens: levelTokens,
  bossText: bossText,
  targetOf: targetOf,
  stageUnlocked: stageUnlocked,
  nextLevel: nextLevel,
  fingerTokens: fingerTokens,
  screens: {
    home: screenHome,
    levels: screenLevels,
    stats: screenStats,
    scores: screenScores,
    settings: screenSettings,
    pause: screenPause,
    result: screenResult,
  },
};
screenHome();
if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frame);
