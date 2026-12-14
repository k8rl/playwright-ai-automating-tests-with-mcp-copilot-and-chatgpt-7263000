import { expect, test } from '@playwright/test';
import users from '../users.json' with { type: 'json' };

const user = users[0];

if (!user) {
  throw new Error('users.json must contain at least one user');
}

test('logs into BuggyBoard with the first user', { tag: '@seed'}, async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Username').fill(user.username);
  await page.getByLabel('Password').fill(user.password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/\/board$/);
});
