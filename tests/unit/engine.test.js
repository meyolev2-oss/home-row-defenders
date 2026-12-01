import { beforeEach, describe, expect, it } from 'vitest';
import { LEVELS, levelById } from '../../client/src/core/levels.js';
import { reviewLevel } from '../../client/src/core/review.js';
import { keyScore, heatFor } from '../../client/src/core/stats.js';
import { S, resetProgress } from '../../client/src/core/storage.js';
import { recKey, recordGramsText } from '../../client/src/core/tracking.js';
import { newGame, press, switchTarget, tick } from '../../client/src/game/engine.js';
import { G, setGame } from '../../client/src/game/state.js';

const first = LEVELS[0];

/** Starts a level and runs the countdown until the first alien is on screen. */
function play(level = first, retry = false) {
  newGame(level, retry);
  while (G.state === 'ready' || !G.aliens.length) tick(0.1);
  return G;
}

const typeNext = () => press(G.aliens[0].text[G.aliens[0].typed]);

function finish() {
  for (let step = 0; step < 20000 && !G.over; step++) {
    tick(0.2);
    if (!G.over && G.aliens[0]) typeNext();
  }
  return G.res;
}

beforeEach(() => {
  resetProgress();
  setGame(null);
});

describe('input', () => {
  it('is ignored before the level starts', () => {
    press('f');
    tick(1);
    newGame(first, false);
    press('f');
    expect(G.ok + G.err).toBe(0);
  });

  it('a correct key advances and scores; a wrong one breaks the combo', () => {
    play();
    typeNext();
    expect(G).toMatchObject({ ok: 1, combo: 1, score: 10 });
    expect(G.aliens[0].typed).toBe(1);
    press('9');
    expect(G).toMatchObject({ err: 1, combo: 0, strikes: 1 });
  });

  it('every third mistake costs a shield, down to losing the level', () => {
    play();
    for (let i = 0; i < 3; i++) press('9');
    expect(G).toMatchObject({ shields: 4, lost: 1, strikes: 0 });
    for (let i = 0; i < 12; i++) press('9');
    tick(0.1);
    expect(G.over).toBe(true);
    expect(G.res).toMatchObject({ win: false, stars: 0 });
    expect(S.stars).toEqual({});
  });

  it('long combos multiply the score', () => {
    play();
    G.combo = 10;
    typeNext();
    expect(G.score).toBe(20);
  });

  it('switching target moves to another alien', () => {
    play();
    switchTarget();
    while (G.aliens.length < 2) tick(0.1);
    const before = G.aliens[0];
    switchTarget();
    expect(G.aliens[0]).not.toBe(before);
  });
});

describe('outcome', () => {
  it('a perfect run wins three stars and is recorded', () => {
    play();
    const result = finish();
    expect(result).toMatchObject({ win: true, stars: 3, acc: 100, lost: 0, newBest: true });
    expect(S.stars[first.id]).toMatchObject({ stars: 3, score: result.score });
    expect(S.hs).toHaveLength(1);
    expect(S.hist).toHaveLength(1);
    expect(S.sess).toHaveLength(1);
  });

  it('a worse replay keeps the best result', () => {
    S.stars[first.id] = { stars: 3, acc: 100, score: 999999 };
    play();
    press('9');
    expect(finish().newBest).toBe(false);
    expect(S.stars[first.id]).toMatchObject({ stars: 3, score: 999999 });
  });

  it('letting everything land loses', () => {
    play();
    while (!G.over) tick(0.1);
    expect(G.res).toMatchObject({ win: false, lost: 5 });
  });

  it('golden aliens repair shields', () => {
    play();
    G.shields = 2;
    G.aliens[0].golden = true;
    while (G.aliens[0]?.golden) typeNext();
    expect(G.shields).toBe(4);
    expect(G.toast.text).toBe('SHIELDS REPAIRED');
  });

  it('the boss is one long text that wins when typed out', () => {
    play(levelById(LEVELS.find((l) => l.boss).id));
    expect(G.aliens).toHaveLength(1);
    expect(finish()).toMatchObject({ win: true });
  });

  it('a boss that arrives ends the level', () => {
    play(LEVELS.find((l) => l.boss));
    while (!G.over) tick(0.5);
    expect(G.res.win).toBe(false);
  });

  it('a retry includes problem sequences', () => {
    S.grams = { fj: 0.9 };
    newGame(first, true);
    expect(G.probs).toEqual(['fj']);
  });

  it('review runs do not change stars, scores or pace', () => {
    S.sess = [{ wpm: 20, f: { fj: 2 } }];
    play(reviewLevel());
    expect(finish().win).toBe(true);
    expect(S.stars).toEqual({});
    expect(S.hs).toEqual([]);
    expect(S.hist).toEqual([]);
  });
});

describe('statistics', () => {
  it('record hits and misses per key, capping slow times', () => {
    recKey('f', true, null);
    recKey('f', true, 5000);
    recKey('f', false, null);
    expect(S.keys.f).toEqual({ n: 2, e: 1, t: 2000, tn: 1 });
    expect(heatFor({ b: 'f', s: 'F' })).toEqual({ n: 2, e: 1, t: 2000, tn: 1 });
  });

  it('need enough data before judging a key', () => {
    expect(keyScore(undefined)).toBe(null);
    expect(keyScore({ n: 10, e: 0, t: 540, tn: 3 })).toBe(0);
    expect(keyScore({ n: 5, e: 5, t: 2100, tn: 3 })).toBe(1);
  });

  it('problem sequences rise on mistakes, fade on success and are bounded', () => {
    recordGramsText('fj', [false, true], 2);
    expect(S.grams.fj).toBeCloseTo(0.35);
    recordGramsText('fj', [], 2);
    expect(S.grams.fj).toBeCloseTo(0.21);
    for (let i = 0; i < 10; i++) recordGramsText('fj', [], 2);
    expect(S.grams.fj).toBeUndefined();
    for (let i = 0; i < 400; i++) S.grams[`g${i}`] = 0.5;
    recordGramsText('fj', [true], 2);
    expect(Object.keys(S.grams)).toHaveLength(300);
  });
});
