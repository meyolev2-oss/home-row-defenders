/* ---------- keyboard model (US ANSI) ---------- */
export var K = function (b, s, f, w, bump) {
  return { b: b, s: s, f: f, w: w || 1, bump: bump };
};
export var L = function (c, f, bump) {
  return K(c, c.toUpperCase(), f, 1, bump);
};
export var M = function (id, label, f, w) {
  return { id: id, label: label, f: f, w: w, mod: true };
};
export var SP = function (w) {
  return { sp: true, w: w };
};
export var ROWS = [
  [
    K('`', '~', 'lp'),
    K('1', '!', 'lp'),
    K('2', '@', 'lr'),
    K('3', '#', 'lm'),
    K('4', '$', 'li'),
    K('5', '%', 'li'),
    K('6', '^', 'ri'),
    K('7', '&', 'ri'),
    K('8', '*', 'rm'),
    K('9', '(', 'rr'),
    K('0', ')', 'rp'),
    K('-', '_', 'rp'),
    K('=', '+', 'rp'),
    M('Backspace', '\u232B', 'rp', 2),
  ],
  [
    M('Tab', 'Tab', 'lp', 1.5),
    L('q', 'lp'),
    L('w', 'lr'),
    L('e', 'lm'),
    L('r', 'li'),
    L('t', 'li'),
    L('y', 'ri'),
    L('u', 'ri'),
    L('i', 'rm'),
    L('o', 'rr'),
    L('p', 'rp'),
    K('[', '{', 'rp'),
    K(']', '}', 'rp'),
    K('\\', '|', 'rp', 1.5),
  ],
  [
    M('Caps', 'Caps', 'lp', 1.75),
    L('a', 'lp'),
    L('s', 'lr'),
    L('d', 'lm'),
    L('f', 'li', true),
    L('g', 'li'),
    L('h', 'ri'),
    L('j', 'ri', true),
    L('k', 'rm'),
    L('l', 'rr'),
    K(';', ':', 'rp'),
    K("'", '"', 'rp'),
    M('Enter', 'Enter', 'rp', 2.25),
  ],
  [
    M('ShiftL', 'Shift', 'lp', 2.25),
    L('z', 'lp'),
    L('x', 'lr'),
    L('c', 'lm'),
    L('v', 'li'),
    L('b', 'li'),
    L('n', 'ri'),
    L('m', 'ri'),
    K(',', '<', 'rm'),
    K('.', '>', 'rr'),
    K('/', '?', 'rp'),
    M('ShiftR', 'Shift', 'rp', 2.75),
  ],
  [SP(4.375), M('Space', '', 'th', 6.25), SP(4.375)],
];
export var CHAR2KEY = {};
ROWS.forEach(function (row) {
  row.forEach(function (k) {
    if (k.sp) return;
    if (k.mod) {
      if (k.id === 'Space') CHAR2KEY[' '] = { id: 'Space', shift: false, f: 'th' };
      return;
    }
    CHAR2KEY[k.b] = { id: k.b, shift: false, f: k.f };
    CHAR2KEY[k.s] = { id: k.b, shift: true, f: k.f };
  });
});
