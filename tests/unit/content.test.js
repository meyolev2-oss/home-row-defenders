import { beforeEach, describe, expect, it } from 'vitest';
import {
  genDrill,
  genFocusTokens,
  makeToken,
  mixProblems,
  pickWords,
  problemGrams,
} from '../../client/src/core/generators.js';
import { fingerTokens, recPair, slowPairs } from '../../client/src/core/finger.js';
import {
  LEVELS,
  bossText,
  levelById,
  levelTokens,
  nextLevel,
  stageBoss,
  stageUnlocked,
  targetOf,
  userTarget,
} from '../../client/src/core/levels.js';
import { STAGES } from '../../client/src/data/stages.js';
import { reviewLevel, reviewPlan } from '../../client/src/core/review.js';
import { S, resetProgress } from '../../client/src/core/storage.js';

const onlyUses = (text, allowed) => [...text].every((c) => c === ' ' || allowed.includes(c));
const repeat = (n, fn) => Array.from({ length: n }, fn);

beforeEach(() => resetProgress());

describe('generators', () => {
  it('drills use only the allowed keys and cover the focus keys', () => {
    const tokens = genDrill(['d', 'k'], 'fjdk', 40);
    expect(tokens).toHaveLength(40);
    for (const token of tokens) expect(onlyUses(token, 'fjdk')).toBe(true);
    expect(tokens.join('')).toContain('d');
    expect(tokens.join('')).toContain('k');
  });

  it.each(['a', 'A', '7', '(', ')', ';', '+'])('a token for %s contains it', (focus) => {
    for (const allowed of ['asdfjkl0123456789', '()[];+']) {
      for (const token of repeat(30, () => makeToken(focus, allowed))) {
        expect(token).toContain(focus);
      }
    }
  });

  it('focus tokens rotate through the focus keys', () => {
    const tokens = genFocusTokens(['f', 'j'], 'fj', 6);
    tokens.forEach((token, i) => expect(token).toContain(i % 2 ? 'j' : 'f'));
  });

  it('words are built from the allowed letters, with made-up ones as filler', () => {
    for (const allowed of ['fj', 'asdfjklgh']) {
      const words = pickWords(allowed, 20);
      expect(words.length).toBeGreaterThanOrEqual(8);
      for (const word of words) expect(onlyUses(word, allowed)).toBe(true);
    }
  });

  it('mixes only significant, typeable problem sequences into a retry', () => {
    S.grams = { as: 0.9, ad: 0.5, zz: 0.9, sa: 0.01 };
    expect(problemGrams('asdf')).toEqual(['as', 'ad']);
    const mixed = mixProblems('ff jj ff jj ff jj', 'asdfj');
    expect(mixed.used.length).toBeGreaterThan(0);
    expect(mixed.used.every((g) => ['as', 'ad'].includes(g))).toBe(true);
    expect(mixed.text.split(' ')).toHaveLength(6);
  });

  it('leaves the text alone when there are no problem sequences', () => {
    expect(mixProblems('ff jj', 'fj')).toEqual({ text: 'ff jj', used: [] });
  });
});

describe('finger training', () => {
  it('ranks the slowest practised pairs first', () => {
    repeat(3, () => recPair('fj', 900));
    repeat(3, () => recPair('dk', 100));
    recPair('as', 5000);
    expect(slowPairs([...'asdfjk'], 5)).toEqual(['fj', 'dk']);
    expect(S.pairs.as.t).toBe(2000);
  });

  it('builds the requested number of typeable tokens', () => {
    repeat(3, () => recPair('fj', 900));
    for (const allowed of ['fj', 'asdfghjkl', 'f']) {
      const tokens = fingerTokens(allowed, 24);
      expect(tokens).toHaveLength(24);
      for (const token of tokens) expect(onlyUses(token, allowed)).toBe(true);
    }
  });
});

describe('levels', () => {
  it('have unique ids and one boss per stage', () => {
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
    STAGES.forEach((_, i) => expect(stageBoss(i).boss).toBe(true));
    expect(levelById('g0-0')).toBe(LEVELS[0]);
  });

  it('the personal target follows recent results within 15..100', () => {
    expect(userTarget()).toBe(15);
    S.hist = [30, 40, 50];
    expect(userTarget()).toBe(42);
    expect(targetOf(LEVELS[10])).toBe(46);
    S.hist = [500];
    expect(userTarget()).toBe(100);
    expect(targetOf(LEVELS.at(-1))).toBe(100);
  });

  it('beating a boss opens the next stage', () => {
    expect(stageUnlocked(1)).toBe(false);
    S.stars[stageBoss(0).id] = { stars: 1 };
    expect(stageUnlocked(1)).toBe(true);
    expect(stageUnlocked(2)).toBe(false);
  });

  it('continue points at the first open level without stars', () => {
    expect(nextLevel().id).toBe('g0-0');
    S.stars['g0-0'] = { stars: 3 };
    expect(nextLevel().id).toBe('g0-1');
    for (const level of LEVELS) S.stars[level.id] = { stars: 1 };
    expect(nextLevel()).toBe(LEVELS.at(-1));
  });

  it('every level produces enough typeable text', () => {
    for (const level of LEVELS) {
      if (level.boss) {
        expect(bossText(level).length).toBeGreaterThanOrEqual(240);
      } else {
        const tokens = levelTokens(level, 200);
        expect(tokens.length).toBeGreaterThanOrEqual(12);
        expect(tokens.every((t) => t.length <= 10)).toBe(true);
      }
    }
  });
});

describe('review mode', () => {
  it('is empty without sessions', () => {
    expect(reviewPlan()).toMatchObject({ sessions: 0, seqs: [], toks: [], target: 15 });
    expect(reviewLevel().review).toBe(true);
  });

  it('weighs recent sessions more and drops overlapping sequences', () => {
    S.sess = [
      { wpm: 30, f: { as: 5, asd: 1 } },
      { wpm: 40, f: { fj: 2 } },
    ];
    const plan = reviewPlan();
    expect(plan.seqs).toEqual(['as', 'fj']);
    expect(plan.target).toBe(30);
    expect(plan.toks).toHaveLength(12);
  });

  it('pairs up sequences when there are many', () => {
    const f = Object.fromEntries([...'abcdefghijklmnop'].map((c) => [c + c, 1]));
    S.sess = [{ wpm: 0, f }];
    const plan = reviewPlan();
    expect(plan.seqs).toHaveLength(16);
    expect(plan.toks).toHaveLength(8);
    expect(plan.target).toBe(15);
  });
});
