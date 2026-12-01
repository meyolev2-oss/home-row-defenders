// Checks a deployed environment from the outside.
// SMOKE_URL is the address to test; EXPECTED_COMMIT is the commit that was just deployed.
import { test, expect } from '@playwright/test';

const expected = process.env.EXPECTED_COMMIT;

test('the expected version is live', async ({ request }) => {
  test.setTimeout(6 * 60_000);
  // The previous version keeps answering until the new one passes its health check.
  await expect
    .poll(
      async () => {
        const response = await request.get('/version').catch(() => null);
        if (!response?.ok()) return null;
        const { commit } = await response.json();
        return expected ? commit : 'any';
      },
      { timeout: 5 * 60_000, intervals: [5_000] },
    )
    .toBe(expected ?? 'any');

  expect((await request.get('/healthz')).status()).toBe(200);
});

test('the game loads without errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Home Row Defenders');
  await expect(page.getByRole('button', { name: /^Continue:/ })).toBeVisible();
  expect(errors).toEqual([]);
});
