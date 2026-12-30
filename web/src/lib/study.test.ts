import { describe, it, expect } from 'vitest';
import { calendar, lessonUrl, recommendation, searchKey } from './study';
import type { Course, Lesson } from './contracts';

const now = Date.parse('2000-12-31T17:00:00Z'); // Monday at midnight in Vietnam
const lesson = (id: string, overdueDays: number): Lesson => ({
  id,
  title: id,
  progress: {
    lessonId: id,
    started: true,
    completed: true,
    inProgress: false,
    dueAt: new Date(now - overdueDays * 86400_000).toISOString(),
    lastAt: new Date(now).toISOString(),
    reviewed: false,
    correct: 1,
    total: 2
  }
});
const course: Course = {
  id: 'demo',
  title: '',
  art: '',
  description: '',
  subject: '',
  joined: true,
  lessons: [lesson('future', -1), lesson('today', 0), lesson('past', 1)]
};

describe('Study dashboard', () => {
  it('preserves a weekend streak on Monday until the learner can answer', () => {
    const activity = ['2000-12-31', '2000-12-30', '2000-12-28'].map((date) => ({
      date,
      total: 2,
      correct: 1
    }));
    expect(calendar(now - 1, activity).days[6]).toMatchObject({ today: true, total: 2 });
    const week = calendar(now, activity);
    expect(week.days[0]).toMatchObject({ today: true, total: 0, date: '2001-01-01' });
    expect(week.streak).toBe(2);
    expect(calendar(now + 86400_000, activity).streak).toBe(0);
  });

  it('offers the oldest active review first and switches from replay at local midnight', () => {
    const left = { ...course, joined: false, lessons: [lesson('left', 5)] };
    expect(recommendation([left, course], now)?.lesson.id).toBe('past');
    expect(lessonUrl(course.lessons[1], now - 1)).toBe('/learn/today?mode=replay');
    expect(lessonUrl(course.lessons[1], now)).toBe('/learn/today?mode=review');
  });

  it('normalizes Vietnamese titles, extra whitespace and diacritics for search', () => {
    expect(searchKey(' ĐỊA  LÝ qua BẢN ĐỒ ')).toBe('dia ly qua ban do');
  });
});
