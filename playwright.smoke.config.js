import { defineConfig, devices } from '@playwright/test';

if (!process.env.SMOKE_URL) throw new Error('Set SMOKE_URL to the environment to test.');

export default defineConfig({
  testDir: 'tests/smoke',
  forbidOnly: !!process.env.CI,
  workers: 1,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: process.env.SMOKE_URL, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
