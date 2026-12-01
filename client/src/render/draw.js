import { S } from '../core/storage.js';
import { rnd, clamp } from '../core/utils.js';
import { STAGES } from '../data/stages.js';
import { BAR_H, LAND_Y } from '../game/engine.js';
import { G } from '../game/state.js';
import { view } from '../ui/state.js';
import { SHIP, spriteCanvas, drawAlien } from './sprites.js';

/* ---------- rendering ---------- */
export var cv = document.getElementById('cv'),
  cx = cv.getContext('2d');
export var stars = [];
for (var i = 0; i < 90; i++)
  stars.push({ x: Math.random() * 960, y: Math.random() * 640, l: rnd(3) });
export var bgT = 0;
export function advanceBackground(dt) {
  bgT += dt;
}
export function curPal() {
  return STAGES[G ? G.L.stage : view.menuStage].pal;
}
export function drawBg() {
  var pal = curPal(),
    gr = cx.createLinearGradient(0, 0, 0, 640);
  gr.addColorStop(0, pal.bg1);
  gr.addColorStop(1, pal.bg2);
  cx.fillStyle = gr;
  cx.fillRect(0, 0, 960, 640);
  stars.forEach(function (s) {
    var sp = [6, 14, 28][s.l],
      y = (s.y + bgT * sp) % 640;
    cx.fillStyle = 'rgba(255,255,255,' + [0.35, 0.6, 0.9][s.l] + ')';
    cx.fillRect(s.x, y, s.l + 1, s.l + 1);
  });
  var pg = cx.createRadialGradient(480, 980, 300, 480, 980, 560);
  pg.addColorStop(0, pal.planet);
  pg.addColorStop(0.9, pal.bg2);
  pg.addColorStop(1, 'rgba(0,0,0,0)');
  cx.fillStyle = pg;
  cx.beginPath();
  cx.arc(480, 980, 560, 0, 6.283);
  cx.fill();
  cx.strokeStyle = pal.main;
  cx.globalAlpha = 0.25;
  cx.lineWidth = 2;
  cx.beginPath();
  cx.arc(480, 980, 430, 0, 6.283);
  cx.stroke();
  cx.globalAlpha = 1;
}
export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
export function drawLabel(a, isTarget, pal, yOff) {
  var f = 'bold 20px ui-monospace,Menlo,Consolas,monospace';
  cx.font = f;
  var cw = cx.measureText('M').width,
    w = a.text.length * cw + 16,
    x = a.x - w / 2,
    y = a.y + yOff;
  cx.fillStyle = 'rgba(6,8,14,.82)';
  roundRect(cx, x, y, w, 28, 7);
  cx.fill();
  if (isTarget) {
    cx.strokeStyle = pal.main;
    cx.lineWidth = 2;
    roundRect(cx, x, y, w, 28, 7);
    cx.stroke();
  }
  cx.textBaseline = 'middle';
  for (var i = 0; i < a.text.length; i++) {
    var chx = x + 8 + i * cw;
    if (i < a.typed) {
      cx.fillStyle = '#8bd5a0';
    } else if (i === a.typed && isTarget) {
      cx.fillStyle = pal.main;
      cx.fillRect(chx - 1, y + 4, cw + 2, 20);
      cx.fillStyle = '#05060a';
    } else cx.fillStyle = '#e8eaf2';
    cx.fillText(a.text[i] === ' ' ? '_' : a.text[i], chx, y + 15);
  }
}
export function drawBossText(a, pal) {
  var f = 'bold 19px ui-monospace,Menlo,Consolas,monospace';
  cx.font = f;
  cx.textBaseline = 'middle';
  var cw = cx.measureText('M').width,
    maxc = Math.floor(780 / cw),
    words = a.text.split(' '),
    lines = [],
    cur = '';
  words.forEach(function (w) {
    if ((cur + (cur ? ' ' : '') + w).length > maxc) {
      lines.push(cur);
      cur = w;
    } else cur += (cur ? ' ' : '') + w;
  });
  if (cur) lines.push(cur);
  var x0 = 480 - (maxc * cw) / 2,
    y0 = 385,
    lh = 28,
    pad = 16;
  cx.fillStyle = 'rgba(6,8,14,.86)';
  roundRect(cx, x0 - pad, y0 - pad, maxc * cw + pad * 2, lines.length * lh + pad * 2, 10);
  cx.fill();
  cx.strokeStyle = pal.main;
  cx.lineWidth = 2;
  roundRect(cx, x0 - pad, y0 - pad, maxc * cw + pad * 2, lines.length * lh + pad * 2, 10);
  cx.stroke();
  var idx = 0;
  lines.forEach(function (ln, li) {
    var n = ln.length + (li < lines.length - 1 ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var gi = idx + i,
        chx = x0 + i * cw,
        y = y0 + li * lh,
        chr = i < ln.length ? ln[i] : ' ';
      if (gi < a.typed) cx.fillStyle = '#8bd5a0';
      else if (gi === a.typed) {
        cx.fillStyle = pal.main;
        cx.fillRect(chx - 1, y + 2, cw + 2, 22);
        cx.fillStyle = '#05060a';
      } else cx.fillStyle = '#e8eaf2';
      cx.fillText(chr === ' ' ? '_' : chr, chx, y + 13);
    }
    idx += ln.length + 1;
  });
}
export function drawShip(g) {
  var px = 5,
    sc = spriteCanvas(
      'ship',
      SHIP,
      false,
      px,
      { main: '#5ad7ff', hi: '#ffffff', sh: '#1a7da0', eye: '#fff' },
      14,
    );
  cx.drawImage(sc.cv, (g.shipX || 480) - 6.5 * px - sc.pad, 564 - sc.pad);
}
export function drawHud(g, pal) {
  var F = 'ui-monospace,Menlo,Consolas,monospace';
  cx.fillStyle = '#0b0d14';
  cx.fillRect(0, 0, 960, BAR_H);
  cx.fillStyle = pal.main;
  cx.globalAlpha = 0.6;
  cx.fillRect(0, BAR_H - 2, 960, 2);
  cx.globalAlpha = 1;
  cx.textBaseline = 'alphabetic';
  cx.textAlign = 'left';
  function cell(x, label, val, col, al) {
    cx.textAlign = al || 'left';
    cx.font = '11px ' + F;
    cx.fillStyle = '#7b8294';
    cx.fillText(label, x, 22);
    cx.font = 'bold 20px ' + F;
    cx.fillStyle = col || '#ffffff';
    cx.fillText(val, x, 48);
  }
  var mult = Math.min(8, 1 + Math.floor(g.combo / 10)) * (g.power.dbl > 0 ? 2 : 1);
  var wpm = g.active > 3 ? g.timed / 5 / (g.active / 60) : 0,
    tot = g.ok + g.err,
    acc = tot ? (100 * g.ok) / tot : 100;
  var rt = Math.floor(g.runT || 0),
    tm = Math.floor(rt / 60) + ':' + String(rt % 60).padStart(2, '0');
  var st = g.strikes || 0;
  cell(16, 'SCORE', String(g.score).padStart(7, '0'));
  cell(150, 'COMBO', g.combo + ' x' + mult, g.combo > 0 ? '#ffd54a' : '#7b8294');
  cell(250, 'MISTAKES', '\u25CF'.repeat(st) + '\u25CB'.repeat(3 - st), '#f7768e');
  cell(345, 'TIME', tm, '#c8cfe0');
  cell(425, 'WPM', (wpm ? Math.round(wpm) : '--') + '/' + g.target, '#9ad7ff');
  cell(535, 'ACC', acc.toFixed(0) + '%', acc >= 95 ? '#8bd5a0' : acc >= 90 ? '#ffd54a' : '#f7768e');
  if (g.power.dbl > 0) cell(610, 'BONUS', 'x2 ' + Math.ceil(g.power.dbl), '#ffd54a');
  cx.textAlign = 'right';
  cx.font = '11px ' + F;
  cx.fillStyle = '#7b8294';
  cx.fillText(g.L.title.toUpperCase(), 944, 22);
  for (var i = 0; i < 5; i++) {
    var x = 932 - i * 26,
      y = 30;
    cx.fillStyle = i < g.shields ? '#5ad7ff' : '#232838';
    cx.beginPath();
    cx.moveTo(x - 9, y);
    cx.lineTo(x + 9, y);
    cx.lineTo(x + 9, y + 10);
    cx.lineTo(x, y + 19);
    cx.lineTo(x - 9, y + 10);
    cx.closePath();
    cx.fill();
  }
  cx.textAlign = 'center';
}
export function draw() {
  var fx = S.settings.fx,
    g = G;
  cx.save();
  if (g && g.shake > 0 && fx)
    cx.translate((Math.random() - 0.5) * 8 * g.shake * 3, (Math.random() - 0.5) * 8 * g.shake * 3);
  drawBg();
  if (g) {
    var pal = curPal();
    var by = g.shields > 0 ? '#5ad7ff' : '#f7768e';
    cx.strokeStyle = g.flash > 0 ? '#f7768e' : by;
    cx.globalAlpha = 0.55;
    cx.lineWidth = 2;
    cx.setLineDash([10, 8]);
    cx.beginPath();
    cx.moveTo(0, LAND_Y + 14);
    cx.lineTo(960, LAND_Y + 14);
    cx.stroke();
    cx.setLineDash([]);
    cx.globalAlpha = 1;
    var t = g.t;
    g.aliens.forEach(function (a, i) {
      if (a.boss) {
        var px = 9;
        a.spr = 2;
        drawAlien(cx, a, { main: '#ff6a8a', hi: '#ffd0da', sh: '#9a1f3d' }, t, px);
        cx.fillStyle = 'rgba(255,255,255,.08)';
        cx.fillStyle = '#1a1d28';
        cx.fillRect(330, a.y - 18, 300, 8);
        cx.fillStyle = '#f7768e';
        cx.fillRect(330, a.y - 18, 300 * (1 - a.typed / a.text.length), 8);
      } else {
        var d2 = drawAlien(cx, a, pal, t, 4);
        drawLabel(a, i === 0, pal, d2.h + 6);
      }
    });
    var b = g.aliens[0];
    if (b && b.boss) drawBossText(b, pal);
    g.beams.forEach(function (bm) {
      cx.strokeStyle = 'rgba(120,230,255,' + bm.t / 0.12 + ')';
      cx.lineWidth = 3;
      cx.shadowColor = '#5ad7ff';
      cx.shadowBlur = 12;
      cx.beginPath();
      cx.moveTo(bm.x, 572);
      cx.lineTo(bm.tx, bm.ty);
      cx.stroke();
      cx.shadowBlur = 0;
    });
    g.fx.forEach(function (p) {
      cx.globalAlpha = clamp(p.life / 0.6, 0, 1);
      cx.fillStyle = p.col;
      cx.fillRect(p.x, p.y, 3, 3);
    });
    cx.globalAlpha = 1;
    drawShip(g);
    drawHud(g, pal);
    if (view.capsOn && !g.over) {
      cx.fillStyle = 'rgba(247,118,142,.92)';
      cx.fillRect(330, BAR_H + 10, 300, 28);
      cx.fillStyle = '#10131b';
      cx.font = 'bold 15px ui-monospace,Menlo,Consolas,monospace';
      cx.textAlign = 'center';
      cx.fillText('CAPS LOCK IS ON', 480, BAR_H + 29);
    }
    if (g.flash > 0) {
      cx.fillStyle = 'rgba(247,118,142,' + g.flash * 0.8 + ')';
      cx.fillRect(0, 0, 960, 640);
    }
    if (g.toast) {
      cx.font = 'bold 30px ui-monospace,Menlo,Consolas,monospace';
      cx.fillStyle = '#ffd54a';
      cx.textAlign = 'center';
      cx.fillText(g.toast.text, 480, 250);
    }
    if (g.state === 'ready' && !g.over) {
      cx.fillStyle = 'rgba(5,6,10,.7)';
      cx.fillRect(0, 170, 960, 235);
      cx.textAlign = 'center';
      cx.fillStyle = pal.main;
      cx.font = 'bold 36px ui-monospace,Menlo,Consolas,monospace';
      cx.fillText(g.L.title, 480, 230);
      cx.fillStyle = '#d9dce3';
      cx.font = '18px ui-monospace,Menlo,Consolas,monospace';
      cx.fillText(
        "Type the lowest alien's text. _ means press the space bar. Target " + g.target + ' WPM.',
        480,
        275,
      );
      cx.fillStyle = '#9aa3b8';
      cx.font = '16px ui-monospace,Menlo,Consolas,monospace';
      cx.fillText(
        '3 mistakes cost a shield. Aliens that land cost one too. Lose all 5 and the wave is lost.',
        480,
        303,
      );
      cx.font = '18px ui-monospace,Menlo,Consolas,monospace';
      if (g.probs.length) {
        cx.fillStyle = '#e0af68';
        cx.fillText('Includes sequences you struggled with: ' + g.probs.join(', '), 480, 332);
      }
      cx.fillStyle = '#ffffff';
      cx.font = 'bold 40px ui-monospace,Menlo,Consolas,monospace';
      cx.fillText(g.readyT > 1.6 ? 'READY' : g.readyT > 0.8 ? 'SET' : 'GO', 480, 380);
    }
  }
  cx.restore();
}
