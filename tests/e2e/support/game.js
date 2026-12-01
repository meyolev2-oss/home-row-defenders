// Helpers shared by the end-to-end tests. They talk to the game through
// window.KI (the engine hooks the game exposes) and through the real DOM.
import { test as base, expect } from '@playwright/test';

export const STORAGE_KEY = 'homerowdefenders.v1';

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      // window.__seed(n) makes Math.random deterministic from that point on.
      window.__seed = (seed) => {
        let a = seed >>> 0;
        Math.random = () => {
          a = (a + 0x6d2b79f5) >>> 0;
          let t = a;
          t = Math.imul(t ^ (t >>> 15), t | 1);
          t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      };
    });
    await use(page);
    expect(errors, 'uncaught errors in the page').toEqual([]);
  },
});

export { expect };

export const button = (page, name) => page.getByRole('button', { name });

export async function openGame(page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Home Row Defenders');
}

/** Replaces the saved progress and reloads so the game picks it up. */
export async function seedProgress(page, progress) {
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key, JSON.stringify(value)),
    [STORAGE_KEY, progress],
  );
  await page.reload();
}

export const savedProgress = (page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);

export async function startFirstLevel(page) {
  await button(page, /^Continue:/).click();
}

/** Advances game time past the READY / SET / GO countdown. */
export const skipCountdown = (page) =>
  page.evaluate(() => {
    while (window.KI.getG().state === 'ready') window.KI.tick(0.1);
  });

/** Plays the current level to the end, typing every character correctly. */
export const playPerfectly = (page) =>
  page.evaluate(() => {
    const { KI } = window;
    const game = KI.getG();
    for (let step = 0; step < 20000 && !game.over; step++) {
      const alien = game.aliens[0];
      KI.tick(alien && game.state === 'play' ? 0.2 : 0.1);
      if (!game.over && game.aliens[0] && game.state === 'play') {
        KI.press(game.aliens[0].text[game.aliens[0].typed]);
      }
    }
    return game.res;
  });

/** Lets every alien land without typing anything. */
export const playIdle = (page) =>
  page.evaluate(() => {
    const { KI } = window;
    const game = KI.getG();
    for (let step = 0; step < 20000 && !game.over; step++) KI.tick(0.1);
    return game.res;
  });
