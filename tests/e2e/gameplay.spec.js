import {
  test,
  expect,
  button,
  openGame,
  savedProgress,
  startFirstLevel,
  skipCountdown,
  playPerfectly,
  playIdle,
} from './support/game.js';

test.beforeEach(async ({ page }) => {
  await openGame(page);
});

test('real key presses hit and miss; three misses cost a shield', async ({ page }) => {
  await startFirstLevel(page);
  await skipCountdown(page);
  await page.waitForFunction(() => window.KI.getG().aliens.length > 0);
  const state = () =>
    page.evaluate(() => {
      const g = window.KI.getG();
      return { ok: g.ok, err: g.err, shields: g.shields, strikes: g.strikes || 0 };
    });

  const next = await page.evaluate(() => {
    const a = window.KI.getG().aliens[0];
    return a.text[a.typed];
  });
  await page.keyboard.press(next === ' ' ? 'Space' : next);
  expect(await state()).toMatchObject({ ok: 1, err: 0, shields: 5 });

  // "9" never appears in the first level, so it is always a miss.
  await page.keyboard.press('9');
  await page.keyboard.press('9');
  expect(await state()).toMatchObject({ err: 2, shields: 5, strikes: 2 });
  await page.keyboard.press('9');
  expect(await state()).toMatchObject({ err: 3, shields: 4, strikes: 0 });
});

test('Escape pauses and resumes', async ({ page }) => {
  await startFirstLevel(page);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Paused' })).toBeVisible();

  const time = () => page.evaluate(() => window.KI.getG().t);
  const pausedAt = await time();
  await page.waitForTimeout(300);
  expect(await time()).toBe(pausedAt);

  await button(page, 'Resume').click();
  await page.waitForFunction((t) => window.KI.getG().t > t, pausedAt);
});

test('winning a level gives stars, saves progress and offers the next level', async ({ page }) => {
  await page.evaluate(() => window.__seed(42));
  await startFirstLevel(page);
  const result = await playPerfectly(page);

  expect(result).toMatchObject({ win: true, stars: 3, acc: 100, lost: 0, newBest: true });
  await expect(page.getByRole('heading', { name: 'Wave cleared' })).toBeVisible();
  await expect(button(page, /^Next:/)).toBeVisible();

  const saved = await savedProgress(page);
  expect(saved.stars['g0-0']).toMatchObject({ stars: 3, acc: 100, score: result.score });
  expect(saved.hs).toHaveLength(1);
  expect(saved.sess).toHaveLength(1);
  expect(saved.hist).toHaveLength(1);

  await page.reload();
  await expect(page.getByText('★ 3 /')).toBeVisible();
  await expect(button(page, /^Continue:/)).toContainText('mixed');

  await button(page, 'High scores').click();
  await expect(page.getByRole('cell', { name: String(result.score) })).toBeVisible();
});

test('doing nothing loses the level and awards nothing', async ({ page }) => {
  await startFirstLevel(page);
  const result = await playIdle(page);

  expect(result).toMatchObject({ win: false, stars: 0, lost: 5 });
  await expect(page.getByRole('heading', { name: 'Overrun' })).toBeVisible();
  expect((await savedProgress(page)).stars).toEqual({});
});

test('a boss level can be beaten', async ({ page }) => {
  await button(page, 'Levels').click();
  await button(page, /Boss: Verdant Moon guardian/).click();
  const result = await playPerfectly(page);

  expect(result).toMatchObject({ win: true, stars: 3 });
  await expect(page.getByRole('heading', { name: 'Boss defeated' })).toBeVisible();
});

test('mistakes unlock the review mode', async ({ page }) => {
  await expect(button(page, 'Review: play a level first')).toBeDisabled();
  await startFirstLevel(page);
  await skipCountdown(page);
  await page.evaluate(() => {
    const { KI } = window;
    const g = KI.getG();
    while (!g.aliens.length) KI.tick(0.1);
    // Miss once on the second character, then finish the word.
    KI.press(g.aliens[0].text[0]);
    KI.press('9');
  });
  await playPerfectly(page);

  await button(page, 'Home').click();
  await button(page, /^Review mistakes/).click();
  expect(await page.evaluate(() => window.KI.getG().L.review)).toBe(true);
  const result = await playPerfectly(page);
  expect(result.win).toBe(true);
  await expect(page.getByRole('heading', { name: 'Review complete' })).toBeVisible();
});
