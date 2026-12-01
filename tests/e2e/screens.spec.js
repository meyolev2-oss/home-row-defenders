import {
  test,
  expect,
  button,
  openGame,
  seedProgress,
  savedProgress,
  STORAGE_KEY,
} from './support/game.js';

test.beforeEach(async ({ page }) => {
  await openGame(page);
});

test('home screen', async ({ page }) => {
  await expect(button(page, 'Continue: f j · drill')).toBeVisible();
  for (const name of ['Levels', 'Stats and weak keys', 'High scores', 'Settings']) {
    await expect(button(page, name)).toBeVisible();
  }
});

test('levels screen locks later stages', async ({ page }) => {
  await button(page, 'Levels').click();
  await expect(page.getByRole('heading', { level: 3 })).toHaveText([
    'Practice',
    '1. Verdant Moon',
    '2. Glacier Ring - locked: beat the previous boss',
    '3. Nebula Gate - locked: beat the previous boss',
    '4. Ember Belt - locked: beat the previous boss',
    '5. The Void - locked: beat the previous boss',
  ]);
  await expect(button(page, /Boss: Glacier Ring guardian/)).toBeDisabled();
  await button(page, '← Back').click();
  await expect(button(page, /^Continue:/)).toBeVisible();
});

test('the menu works from the keyboard', async ({ page }) => {
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Levels' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button(page, /^Continue:/)).toBeVisible();
});

test('stats screen without data', async ({ page }) => {
  await button(page, 'Stats and weak keys').click();
  await expect(page.getByText('No data yet.')).toBeVisible();
});

test('high scores screen without data', async ({ page }) => {
  await button(page, 'High scores').click();
  await expect(page.getByRole('cell', { name: 'Clear a level to set a score.' })).toBeVisible();
});

test('settings persist across reloads', async ({ page }) => {
  await button(page, 'Settings').click();
  await button(page, 'Off').click(); // sound: off -> on
  await expect.poll(async () => (await savedProgress(page)).settings.sound).toBe(true);
  await page.reload();
  await button(page, 'Settings').click();
  await expect(button(page, 'On')).toHaveCount(2);
});

test('reset deletes progress only after confirmation', async ({ page }) => {
  await seedProgress(page, { stars: { 'g0-0': { stars: 2, acc: 96, score: 100 } } });
  await button(page, 'Settings').click();

  page.once('dialog', (dialog) => dialog.dismiss());
  await button(page, 'Reset').click();
  expect((await savedProgress(page)).stars['g0-0'].stars).toBe(2);

  page.once('dialog', (dialog) => dialog.accept());
  await button(page, 'Reset').click();
  await expect.poll(async () => (await savedProgress(page)).stars).toEqual({});
});

test('corrupt saved data falls back to a fresh start', async ({ page }) => {
  await page.evaluate((key) => localStorage.setItem(key, '{not json'), STORAGE_KEY);
  await page.reload();
  await expect(button(page, 'Continue: f j · drill')).toBeVisible();
});
