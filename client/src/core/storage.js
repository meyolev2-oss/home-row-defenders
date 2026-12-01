/* ---------- storage ---------- */
export var LS_KEY = 'homerowdefenders.v1';
export var memOnly = false;
export function defaults() {
  return {
    stars: {},
    keys: {},
    grams: {},
    pairs: {},
    hs: [],
    nudge: 1,
    sess: [],
    hist: [],
    settings: { sound: false, fx: true },
  };
}
export function load() {
  try {
    var r = localStorage.getItem(LS_KEY);
    if (r) {
      var o = JSON.parse(r),
        d = defaults();
      return {
        stars: o.stars || d.stars,
        keys: o.keys || d.keys,
        grams: o.grams || d.grams,
        pairs: o.pairs || d.pairs,
        hs: o.hs || d.hs,
        nudge: o.nudge || 1,
        sess: Array.isArray(o.sess) ? o.sess : [],
        hist: Array.isArray(o.hist) ? o.hist : [],
        settings: Object.assign(d.settings, o.settings || {}),
      };
    }
  } catch (e) {
    memOnly = true;
  }
  return defaults();
}
export var S = load();
export function save() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(S));
  } catch (e) {
    memOnly = true;
  }
}
/* Wipes all progress and settings. */
export function resetProgress() {
  S = defaults();
  save();
}
