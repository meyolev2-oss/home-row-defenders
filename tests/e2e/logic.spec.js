// Characterization tests: they pin what the original game computes, so that
// refactoring cannot change it silently.
import { test, expect, openGame, seedProgress } from './support/game.js';

test.beforeEach(async ({ page }) => {
  await openGame(page);
});

test('level catalogue', async ({ page }) => {
  const levels = await page.evaluate(() =>
    window.KI.LEVELS.map((l) => ({
      id: l.id,
      title: l.title,
      type: l.type,
      stage: l.stage,
      allowed: l.allowed,
      courseTarget: window.KI.courseTarget(l),
      target: window.KI.targetOf(l),
    })),
  );
  expect(JSON.stringify(levels, null, 1)).toMatchSnapshot('levels.json');
});

test('seeded level generation', async ({ page }) => {
  const games = await page.evaluate(() =>
    window.KI.LEVELS.map((level, index) => {
      window.__seed(1000 + index);
      const g = window.KI.newGame(level, false);
      return {
        id: level.id,
        target: g.target,
        speed: Number(g.vy.toFixed(6)),
        tokens: g.toks,
      };
    }),
  );
  expect(JSON.stringify(games, null, 1)).toMatchSnapshot('generated-levels.json');
});

test('retry mixes in problem sequences', async ({ page }) => {
  await seedProgress(page, { grams: { fj: 0.9, jf: 0.5, dk: 0.1 } });
  const game = await page.evaluate(() => {
    window.__seed(7);
    const g = window.KI.newGame(window.KI.LEVELS[1], true);
    return { problems: g.probs, tokens: g.toks };
  });
  expect(game.problems).not.toContain('dk');
  expect(JSON.stringify(game, null, 1)).toMatchSnapshot('retry.json');
});

for (const { name, hist, expected } of [
  { name: 'no history', hist: [], expected: 15 },
  { name: 'average plus 5%', hist: [30, 40, 50], expected: 42 },
  { name: 'floor', hist: [1], expected: 15 },
  { name: 'ceiling', hist: [200], expected: 100 },
]) {
  test(`personal target: ${name}`, async ({ page }) => {
    await seedProgress(page, { hist });
    expect(await page.evaluate(() => window.KI.userTarget())).toBe(expected);
  });
}

test('a stage opens only after the previous boss is beaten', async ({ page }) => {
  const unlocked = () =>
    page.evaluate(() => window.KI.STAGES.map((_, i) => window.KI.stageUnlocked(i)));
  expect(await unlocked()).toEqual([true, false, false, false, false]);

  const bossId = await page.evaluate(
    () => window.KI.LEVELS.find((l) => l.boss && l.stage === 0).id,
  );
  await seedProgress(page, { stars: { [bossId]: { stars: 1, acc: 92, score: 10 } } });
  expect(await unlocked()).toEqual([true, true, false, false, false]);
});

test('review plan ranks recent mistakes and sets an easier pace', async ({ page }) => {
  await seedProgress(page, {
    sess: [
      { wpm: 30, f: { as: 5 } },
      { wpm: 40, f: { fj: 2, dkd: 1 } },
    ],
  });
  const plan = await page.evaluate(() => {
    window.__seed(3);
    return window.KI.reviewPlan();
  });
  expect(plan.sessions).toBe(2);
  expect(plan.seqs).toEqual(['as', 'fj', 'dkd']);
  expect(plan.target).toBe(30);
  expect(plan.toks).toHaveLength(12);
});
