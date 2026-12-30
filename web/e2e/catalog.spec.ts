import { expect, test } from '@playwright/test';

test('search by lesson without accents, join, leave and restore a course', async ({ page }) => {
  await page.goto('/courses');
  await page.getByRole('button', { name: 'Vật lý' }).click();
  await expect(page.locator('main .course')).toHaveCount(1);
  await page.keyboard.press('Control+k');
  const search = page.getByRole('dialog', { name: 'Tìm khóa học' });
  await search.getByRole('textbox').fill('do duong tren ban do');
  await search.getByRole('link', { name: 'Địa lý qua bản đồ' }).click();
  const enroll = page.getByRole('button', { name: 'Tham gia khóa học' });
  await enroll.click();
  const leave = page.getByRole('button', { name: 'Rời khóa học', exact: true });
  await expect(leave).toBeVisible();
  await page.goto('/library');
  await page.getByRole('link', { name: /Địa lý qua bản đồ/ }).click();
  await leave.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Rời khóa học' }).click();
  await expect(enroll).toBeVisible();
  await page.goto('/library');
  await expect(page.getByText('Bạn muốn học gì hôm nay?')).toBeVisible();
  await page.goto('/courses/earth');
  await enroll.click();
  await expect(leave).toBeVisible();
});

test('readiness checks include the database and do not create guests', async ({ request }) => {
  const response = await request.get('/api/health', { headers: { accept: 'text/html' } });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ ready: true });
  expect(response.headers()).not.toHaveProperty('set-cookie');
});
