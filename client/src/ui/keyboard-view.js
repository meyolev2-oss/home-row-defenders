import { ROWS } from '../data/keyboard.js';
import { keyScore, heatFor } from '../core/stats.js';
import { esc } from '../core/utils.js';

export function kbdHTML(o) {
  o = o || {};
  return (
    '<div class="kb' +
    (o.heat ? ' heat' : '') +
    '">' +
    ROWS.map(function (row) {
      return (
        '<div class="kr">' +
        row
          .map(function (k) {
            if (k.sp) return '<div class="sp" style="--w:' + k.w + '"></div>';
            var id = k.mod ? k.id : k.b,
              inner,
              style = '--w:' + k.w,
              title = '';
            if (k.mod) inner = esc(k.label);
            else if (/[a-z]/.test(k.b)) inner = k.b.toUpperCase();
            else inner = '<small>' + esc(k.s) + '</small>' + esc(k.b);
            if (o.heat) {
              var st = heatFor(k),
                sc = keyScore(st);
              if (sc !== null) {
                style += ';background:hsl(' + Math.round(120 - 120 * sc) + ',45%,30%)';
                title =
                  (id === ' ' ? 'Space' : id) +
                  ': ' +
                  Math.round(st.t / st.tn) +
                  ' ms avg, ' +
                  ((100 * st.e) / (st.n + st.e)).toFixed(1) +
                  '% errors';
              } else if (!k.mod || k.id === 'Space') title = 'Not enough data yet';
            }
            return (
              '<div class="key f-' +
              k.f +
              (k.bump ? ' bump' : '') +
              '" data-k="' +
              esc(id) +
              '" style="' +
              style +
              '" title="' +
              esc(title) +
              '">' +
              inner +
              '</div>'
            );
          })
          .join('') +
        '</div>'
      );
    }).join('') +
    '</div>'
  );
}
