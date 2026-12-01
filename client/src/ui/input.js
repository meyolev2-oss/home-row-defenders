import { press, switchTarget } from '../game/engine.js';
import { G, setGame } from '../game/state.js';
import {
  act,
  backAct,
  btns,
  hideUI,
  moveRow,
  screenHome,
  screenLevels,
  screenPause,
  sel,
  setSel,
  ui,
} from './screens.js';
import { view } from './state.js';

ui.addEventListener('mouseover', function (e) {
  var t = e.target.closest && e.target.closest('.mbtn');
  if (!t || t.disabled) return;
  var i = btns().indexOf(t);
  if (i >= 0 && i !== sel) setSel(i, true);
});
ui.addEventListener('click', function (e) {
  var t = e.target.closest('[data-a]');
  if (t && !t.disabled) act(t.dataset.a, t);
});
ui.addEventListener('mousemove', function (e) {
  var t = e.target.closest('.mbtn');
  if (!t || t.disabled) return;
  var b = btns(),
    i = b.indexOf(t);
  if (i >= 0 && i !== sel) setSel(i);
});
document.addEventListener(
  'keyup',
  function (e) {
    if (e.getModifierState) view.capsOn = !!e.getModifierState('CapsLock');
  },
  true,
);
document.addEventListener(
  'keydown',
  function (e) {
    if (e.getModifierState) view.capsOn = !!e.getModifierState('CapsLock');
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (view.mode === 'play') {
      if (e.repeat) {
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        if (G && !G.over) {
          screenPause();
        }
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        switchTarget();
        return;
      }
      if (e.key.length !== 1) {
        if (e.key === 'Tab' || e.key === 'Backspace') e.preventDefault();
        return;
      }
      e.preventDefault();
      press(e.key);
      return;
    }
    if (!ui.classList.contains('on')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSel(sel + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSel(sel - 1);
    } else if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      moveRow(1);
    } else if (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) {
      e.preventDefault();
      moveRow(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      var b = btns();
      if (b[sel]) b[sel].click();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (backAct === 'resume') {
        hideUI();
        view.mode = 'play';
      } else if (backAct === 'home') screenHome();
      else if (backAct === 'levels') {
        setGame(null);
        screenLevels();
      }
    }
  },
  true,
);
export function autoPause() {
  if (view.mode === 'play' && G && !G.over) screenPause();
}
document.addEventListener('visibilitychange', function () {
  if (document.hidden) autoPause();
});
window.addEventListener('blur', autoPause);
