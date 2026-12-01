/* ---------- sprites ---------- */
export var SPR = [
  {
    rows: [
      '..a.....',
      '...a...a',
      '..aaaaaa',
      '.aaaaaaa',
      'aaheaaaa',
      'aaaaaaaa',
      'aasaaaaa',
      'a.aaaaas',
    ],
    A: ['a.a.....', 'aa.aa...'],
    B: ['.a.a....', 'a..a.a..'],
  },
  {
    rows: ['.....aaa', '...aaaaa', '..aaaaaa', '.aaheaaa', '.aaaaaaa', '..aasaaa'],
    A: ['...a.a.a', '..a.aa..'],
    B: ['..a.a.a.', '.a.a..a.'],
  },
  {
    rows: ['....aaaa', '..aaaaaa', '.aaaaaaa', 'aaaaaaaa', 'aaaheaaa', 'aaaaaaaa', '..aa..aa'],
    A: ['.aa.aa..', 'aa......'],
    B: ['aa...aa.', '.aa.....'],
  },
];
export var SHIP = [
  '......h......',
  '.....aaa.....',
  '.....aaa.....',
  '..a.aaaaa.a..',
  '.aaaaaaaaaaa.',
  'aaaaaaaaaaaaa',
  'aa.aa...aa.aa',
  'a...a...a...a',
];
export function drawGrid(c, rows, mirror, x, y, px, pal) {
  for (var r = 0; r < rows.length; r++) {
    var row = rows[r];
    for (var i = 0; i < row.length; i++) {
      var ch = row.charAt(i);
      if (ch === '.') continue;
      var col = ch === 'h' ? pal.hi : ch === 's' ? pal.sh : ch === 'e' ? pal.eye : pal.main;
      c.fillStyle = col;
      if (mirror) {
        c.fillRect(x + i * px, y + r * px, px, px);
        c.fillRect(x + (15 - i) * px, y + r * px, px, px);
      } else c.fillRect(x + i * px, y + r * px, px, px);
    }
  }
}
export var SPR_CACHE = {};
export function spriteCanvas(key, rows, mirror, px, pal, glow) {
  var hit = SPR_CACHE[key];
  if (hit) return hit;
  var w = (mirror ? 16 : rows[0].length) * px,
    h = rows.length * px,
    pad = 26;
  var big = document.createElement('canvas');
  big.width = w + pad * 2;
  big.height = h + pad * 2;
  var tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  drawGrid(tmp.getContext('2d'), rows, mirror, 0, 0, px, pal);
  var bc = big.getContext('2d');
  bc.shadowColor = pal.main;
  bc.shadowBlur = glow;
  bc.drawImage(tmp, pad, pad);
  hit = { cv: big, pad: pad, w: w, h: h };
  SPR_CACHE[key] = hit;
  return hit;
}
export function drawAlien(c, a, pal, t, px) {
  var spr = SPR[a.spr % 3],
    frame = Math.floor(t * 2.2 + a.x * 0.01) % 2;
  var rows = spr.rows.concat(frame ? spr.B : spr.A),
    w = 16 * px,
    h = rows.length * px,
    x = a.x - w / 2,
    y = a.y;
  var p = a.golden
    ? { main: '#ffd54a', hi: '#fff6c2', sh: '#b07a00', eye: '#ffffff' }
    : { main: pal.main, hi: pal.hi, sh: pal.sh, eye: '#ffffff' };
  if (a.hit > 0) p = { main: '#ffffff', hi: '#ffffff', sh: '#dddddd', eye: '#ff4466' };
  var sc = spriteCanvas(
    [a.spr % 3, frame, p.main, p.hi, p.sh, px].join('|'),
    rows,
    true,
    px,
    p,
    a.golden ? 22 : 14,
  );
  c.drawImage(sc.cv, x - sc.pad, y - sc.pad);
  return { w: w, h: h };
}
