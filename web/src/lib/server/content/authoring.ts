import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { choice, lesson, numeric } from './builder.ts';
import { scenarioSchema, type Scenario } from './schema.ts';

// A separate example lets an author explore the editor without exposing any catalog answer.
export function example(id: string): Scenario {
  return lesson(
    id,
    'Chuyến tàu buổi sáng',
    'Toán',
    ['Đổi giờ sang phút.', 'Tính số phút đã trôi qua.', 'Tìm thời gian di chuyển giữa hai mốc.'],
    [
      choice(
        'Tàu rời ga lúc 7 giờ 45 và tới lúc 8 giờ 20 cùng sáng. Chuyến đi mất bao lâu?',
        ['25 phút', '35 phút', '75 phút'],
        2,
        'Từ 7 giờ 45 đến 8 giờ là 15 phút. Thêm 20 phút nữa được 35 phút.'
      ),
      numeric('Một giờ có bao nhiêu phút?', 'phút', 60, 'Mỗi giờ gồm 60 phút.'),
      numeric(
        'Từ 7 giờ 45 đến 8 giờ cùng sáng còn bao nhiêu phút?',
        'phút',
        15,
        'Lấy 60 − 45 = 15 phút.'
      ),
      numeric(
        'Xe buýt chạy từ 9 giờ 50 đến 10 giờ 15 cùng sáng. Chuyến xe dài bao nhiêu phút?',
        'phút',
        25,
        'Còn 10 phút nữa đến 10 giờ. Thêm 15 phút là 25 phút.'
      ),
      numeric(
        'Bạn đi bộ từ 6 giờ 40 đến 7 giờ 10 cùng sáng. Bạn đã đi bao nhiêu phút?',
        'phút',
        30,
        'Từ 6 giờ 40 đến 7 giờ là 20 phút. Thêm 10 phút là 30 phút.'
      )
    ]
  ).content;
}

export function parseSource(source: string) {
  let value: unknown;
  try {
    value = JSON.parse(source);
  } catch {
    return { message: 'JSON không hợp lệ. Kiểm tra dấu phẩy, dấu nháy kép và các dấu ngoặc.' };
  }
  const result = scenarioSchema.safeParse(value);
  if (!result.success) {
    return {
      message: result.error.issues
        .slice(0, 4)
        .map((issue) => (issue.path.join('.') || 'Bài học') + ' · ' + issue.message)
        .join('\n')
    };
  }
  return { content: result.data };
}

// Comparing against the exact snapshot last opened prevents accidental overwrites from another tab.
export function editToken(revision: number | null, draft: unknown): string {
  return createHash('sha256')
    .update(JSON.stringify([revision, draft]))
    .digest('hex');
}

export function snapshot(source: Scenario, previous: Scenario | null): Scenario {
  const old = new Map(previous?.items.map((item) => [item.key, item]));
  return {
    ...source,
    lesson_key: previous?.lesson_key ?? source.lesson_key,
    scenario_key: previous?.scenario_key ?? source.scenario_key,
    scenario_revision: (previous?.scenario_revision ?? 0) + 1,
    items: source.items.map((item) => {
      const last = old.get(item.key);
      if (!last) return { ...item, revision: 1 };
      const unchanged = isDeepStrictEqual({ ...item, revision: last.revision }, last);
      return { ...item, revision: unchanged ? last.revision : last.revision + 1 };
    })
  };
}
