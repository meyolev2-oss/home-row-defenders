import { test, expect } from '@playwright/test';

test('deliberately broken', () => {
  expect(1).toBe(2);
});
