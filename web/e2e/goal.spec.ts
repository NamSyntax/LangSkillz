import { randomBytes, randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('a guest goal survives registration and follows the learner across devices', async ({
  page,
  browser,
  baseURL
}) => {
  const credentials = {
    email: 'goal-' + randomUUID() + '@example.com',
    password: randomBytes(24).toString('base64url')
  };
  await page.goto('/');
  const origin = new URL(page.url()).origin;
  const metric = page.locator('.daily strong');
  await expect(metric).toHaveText('0 / 5');

  await page.getByRole('button', { name: 'Đổi mục tiêu' }).click();
  await page.getByRole('button', { name: '10 câu', exact: true }).click();
  await page.getByRole('button', { name: 'Lưu mục tiêu' }).click();
  await expect(metric).toHaveText('0 / 10');
  const invalid = await page.request.post('/', {
    form: { goal: '999' },
    headers: { origin, accept: 'text/html' }
  });
  expect(invalid.status()).toBe(422);

  const signup = await page.request.post('/api/auth/sign-up/email', {
    data: { ...credentials, name: 'Học viên' },
    headers: { origin }
  });
  expect(signup.ok()).toBe(true);
  await page.reload();
  await expect(metric).toHaveText('0 / 10');

  // A fresh cookie jar and no client JavaScript exercise server rendering and the native form.
  const other = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    const login = await other.request.post('/api/auth/sign-in/email', {
      data: credentials,
      headers: { origin }
    });
    expect(login.ok()).toBe(true);
    await other.goto('/');
    await expect(other.locator('.daily strong')).toHaveText('0 / 10');
    await other.locator('summary[aria-label="Đổi mục tiêu"]').click();
    await other.getByRole('combobox', { name: 'Mục tiêu mỗi ngày' }).selectOption('15');
    await other.getByRole('button', { name: 'Lưu mục tiêu' }).click();
    await expect(other.locator('.daily strong')).toHaveText('0 / 15');
    await page.reload();
    await expect(metric).toHaveText('0 / 15');
  } finally {
    await other.close();
  }
});
