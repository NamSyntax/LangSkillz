import { randomBytes, randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import type { PracticeState } from '../src/lib/contracts';

async function startAsGuest(page: Page) {
  const home = await page.goto('/');
  expect(home?.status()).toBe(200);
  const guest = await page.evaluate(async () => {
    const { user } = await (await fetch('/api/auth/get-session')).json();
    return { id: user.id, anonymous: user.isAnonymous };
  });
  expect(guest.anonymous).toBe(true);

  const firstRequest = page.waitForResponse(
    (response) => response.request().method() === 'POST' && response.url().endsWith('/api/practice')
  );
  await page.goto('/learn/discounts?mode=resume');
  const response = await firstRequest;
  expect(response.status()).toBe(200);
  const run: PracticeState = await response.json();
  expect(run).toMatchObject({ stage: 'question', item: { key: 'jacket' }, feedback: null });
  expect(run.item).not.toHaveProperty('solution');
  expect(JSON.stringify(run)).not.toContain('monthly pass');
  return { guest, run };
}

async function readRun(page: Page, id: string) {
  return page.evaluate(async (runId) => {
    const response = await fetch('/api/practice?runId=' + encodeURIComponent(runId));
    if (!response.ok) throw new Error('Could not read run: ' + response.status);
    return (await response.json()) as PracticeState;
  }, id);
}

test('a guest corrects a mistake, resumes feedback and keeps the run after registration', async ({
  page
}) => {
  const { guest, run } = await startAsGuest(page);
  const check = page.getByRole('button', { name: 'Kiểm tra' });
  const next = page.getByRole('button', { name: 'Tiếp tục' });
  const answer = page.locator('input[name="answer"]');

  await page.getByRole('button', { name: '$30' }).click();
  await check.click();
  await expect(next).toBeVisible();
  const initial = await readRun(page, run.runId);
  expect(initial.feedback).toMatchObject({ correct: false, given: '$30' });
  expect(initial.feedback).not.toHaveProperty('answer');
  await expect(page.locator('.mascot .no')).toBeVisible();
  await expect(page.locator('.wrong')).toContainText('$30');
  await expect(page.locator('.burst')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.wrong')).toContainText('$30');
  await next.click();

  await page.getByRole('button', { name: 'Giá giảm 20% so với giá gốc' }).click();
  await check.click();
  await next.click();
  await answer.fill('80');
  await check.click();
  await expect(next).toBeVisible();
  const feedback = await readRun(page, run.runId);
  expect(feedback).toMatchObject({
    stage: 'feedback',
    total: 3,
    feedback: { correct: true, given: '80 %' }
  });
  expect(feedback.feedback?.detail).toContain('120 USD');
  await page.reload();
  await expect(next).toBeVisible();
  expect(await readRun(page, run.runId)).toEqual(feedback);
  await next.click();

  await expect(page.getByText(/A bag was \$80/)).toBeVisible();
  await answer.fill('60');
  await check.click();
  await next.click();
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học' })).toBeVisible();
  const completed = await readRun(page, run.runId);
  expect(completed).toMatchObject({
    stage: 'complete',
    total: 4,
    correct: 3,
    dueAt: expect.any(String)
  });

  await page.goto('/mistakes');
  const notebook = page.getByRole('main');
  await expect(notebook).toContainText('The price of a jacket');
  await expect(notebook).toContainText('Đã làm đúng câu thử lại');
  await expect(notebook).toContainText('Ôn ngày');
  const registration = await page.evaluate(
    async (credentials) => {
      const response = await fetch('/api/auth/sign-up/email', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      if (!response.ok) throw new Error('Sign-up failed: ' + response.status);
      const { user } = await (await fetch('/api/auth/get-session')).json();
      return { id: user.id, anonymous: Boolean(user.isAnonymous) };
    },
    {
      name: 'Test Learner',
      email: `student-${randomUUID()}@example.com`,
      password: randomBytes(24).toString('base64url')
    }
  );
  expect(registration.id).not.toBe(guest.id);
  expect(registration.anonymous).toBe(false);
  await page.reload();
  await expect(notebook).toContainText('The price of a jacket');
  expect(await readRun(page, run.runId)).toEqual(completed);
});

test('a second learner cannot read or submit another guest’s run', async ({ page, request }) => {
  const { run } = await startAsGuest(page);
  // The independent request fixture has a different cookie jar from the browser.
  const path = '/api/practice?runId=' + run.runId;
  expect((await request.get(path)).status()).toBe(401);
  expect((await request.get('/', { headers: { accept: 'text/html' } })).status()).toBe(200);
  expect((await request.get(path)).status()).toBe(404);
  const submission = await request.post('/api/practice', {
    data: { runId: run.runId, stepId: run.stepId, answer: ['j2'] }
  });
  expect(submission.status()).toBe(404);
  expect(await readRun(page, run.runId)).toEqual(run);
  const early = await page.evaluate(async () => {
    const res = await fetch('/api/practice', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ lessonId: 'discounts', mode: 'review' })
    });
    return res.status;
  });
  expect(early).toBe(409);
});

test('mobile learner can use Enter, mute feedback and advance directly into another lesson', async ({
  page
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await startAsGuest(page);
  await page.getByRole('button', { name: 'Tắt âm thanh' }).click();
  const correct = page.getByRole('button', { name: '$120' });
  await correct.click();
  await correct.press('Enter');
  await expect(page.getByRole('heading', { name: 'Chính xác!' })).toBeVisible();
  await expect(page.locator('.burst')).toBeVisible();
  await expect(page.locator('.mascot .yes')).toBeVisible();
  const next = page.getByRole('button', { name: 'Tiếp tục' });
  await next.click();
  await page.locator('input[name="answer"]').fill('60');
  await page.keyboard.press('Enter');
  await next.click();
  await page.getByRole('link', { name: 'Bài tiếp theo' }).click();
  await expect(page.locator('.question h1')).toBeVisible();
  await expect(page).not.toHaveURL(/discounts/);
  await expect(page.getByRole('button', { name: 'Bật âm thanh' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
