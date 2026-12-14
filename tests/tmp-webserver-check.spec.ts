import { test, expect } from '@playwright/test';

test('baseURL serves the frontend and proxies the API', async ({ page, request, baseURL }) => {
  expect(baseURL).toBe('http://localhost:5173');
  const health = await request.get('/api/health');
  expect(health.status()).toBe(200);
  expect((await health.json()).ok).toBe(true);
  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
  expect(page.url()).toMatch(/^http:\/\/localhost:5173\//);
});
