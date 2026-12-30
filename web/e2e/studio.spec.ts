import { randomBytes, randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('an author publishes a private draft and a learner completes the released version', async ({
  page,
  context
}) => {
  // The Playwright server owns the isolated test database and cleans it up after the suite.
  const id = randomUUID();
  const course = 'Toán thực tế ' + id;
  const lesson = 'Giờ tàu chạy ' + id;
  const prompt = 'Tàu rời ga lúc 7 giờ 45 và đến ga kế tiếp lúc 8 giờ 20. Tàu chạy bao lâu?';
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const title = page.getByRole('textbox', { name: 'Tên bài học' });

  await page.goto('/studio');
  await page.getByRole('link', { name: 'Đăng nhập để soạn bài' }).click();
  await button('Đăng ký miễn phí').click();
  await page.getByLabel('Tên hiển thị').fill('Tác giả ' + id);
  await page.getByLabel('Email').fill('author-' + id + '@example.com');
  await page.locator('input[name="password"]').fill(randomBytes(24).toString('base64url'));
  await button('Tạo tài khoản').click();
  await expect(page).toHaveURL('/');

  await page.getByRole('link', { name: 'Soạn bài' }).click();
  await page.getByLabel('Tên khóa học').fill(course);
  await page.getByLabel('Môn học').fill('Toán');
  await page.getByLabel('Mô tả').fill('Tính thời gian di chuyển giữa hai thời điểm.');
  await button('Tạo khóa học').click();
  await title.fill(lesson);
  await page.getByLabel('Đề bài').fill(prompt);
  await button('Lưu nháp').click();
  await expect(page.getByRole('status')).toContainText('Đã lưu bản nháp');
  const courseId = new URL(page.url()).searchParams.get('course');
  expect(courseId).toBeTruthy();
  const publicUrl = '/courses/' + courseId;
  const privatePage = await page.request.get(publicUrl, { headers: { accept: 'text/html' } });
  expect(privatePage.status()).toBe(404);
  expect(await privatePage.text()).not.toContain(prompt);

  await page.getByRole('link', { name: course, exact: true }).click();
  const managedLesson = page.getByRole('link', { name: new RegExp(lesson) });
  await expect(managedLesson).toContainText('Bản nháp');
  await managedLesson.click();
  await expect(page.getByLabel('Đề bài')).toHaveValue(prompt);
  await button('Xem trước').click();
  await expect(page.getByRole('article')).toHaveCount(5);
  await page.getByLabel('Chọn đường đi của người học').selectOption('direct');
  await expect(page.getByRole('article')).toHaveCount(3);
  await button('Xuất bản v1').click();
  await expect(page.getByRole('status')).toContainText('Đã xuất bản bài học');

  // Editing again must not replace the title or content a learner sees until the next release.
  const unpublished = 'Bản đang sửa ' + id;
  await title.fill(unpublished);
  await button('Lưu nháp').click();
  await expect(page.getByRole('status')).toContainText('Đã lưu bản nháp');
  await page.getByRole('link', { name: course, exact: true }).click();
  await expect(page.getByRole('link', { name: new RegExp(unpublished) })).toContainText(
    'Có thay đổi chưa xuất bản'
  );

  await context.clearCookies();
  await page.goto(publicUrl);
  await expect(page.getByRole('heading', { name: lesson })).toBeVisible();
  await expect(page.getByRole('main')).not.toContainText(unpublished);
  await button('Tham gia khóa học').click();
  await page.getByRole('link', { name: 'Bắt đầu học' }).click();
  await expect(
    page.getByText('Tàu rời ga lúc 7 giờ 45 và đến ga kế tiếp lúc 8 giờ 20.', { exact: true })
  ).toBeVisible();
  await page.getByRole('button', { name: '35 phút' }).click();
  await button('Kiểm tra').click();
  await button('Tiếp tục').click();
  await page.locator('input[name="answer"]').fill('25');
  await button('Kiểm tra').click();
  await button('Tiếp tục').click();
  await expect(page.getByRole('heading', { name: 'Hoàn thành bài học' })).toBeVisible();
});
