import type { Activity, Course, Lesson } from './contracts';

export function vietnamDate(time: number) {
  return new Date(time + 7 * 3600_000).toISOString().slice(0, 10);
}
export function calendar(time: number, activities: Activity[]) {
  const today = vietnamDate(time);
  const weekday = (new Date(today).getUTCDay() + 6) % 7;
  const totals = new Map(activities.map((a) => [a.date, a.total]));
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = vietnamDate(time + (i - weekday) * 86400_000);
    return {
      date,
      total: totals.get(date) ?? 0,
      label: i === 6 ? 'CN' : 'T' + (i + 2),
      today: date === today
    };
  });
  let streak = 0;
  const start = totals.has(today) ? 0 : 1;
  while (totals.has(vietnamDate(time - (start + streak) * 86400_000))) streak++;
  return { days, today, streak, total: totals.get(today) ?? 0 };
}
export function due(lesson: Lesson, now: number) {
  const p = lesson.progress;
  return Boolean(p?.dueAt && !p.reviewed && new Date(p.dueAt).getTime() <= now);
}
export function done(course: Course) {
  return course.lessons.filter((l) => l.progress?.completed).length;
}
export function lessonUrl(lesson: Lesson, now: number) {
  const mode = due(lesson, now)
    ? 'review'
    : lesson.progress?.completed && !lesson.progress.inProgress
      ? 'replay'
      : 'resume';
  return '/learn/' + encodeURIComponent(lesson.id) + '?mode=' + mode;
}
export function recommendation(courses: Course[], now: number) {
  const all = courses.flatMap((course) => course.lessons.map((lesson) => ({ lesson, course })));
  const joined = all.filter((l) => l.course.joined);
  const review = joined
    .filter((l) => due(l.lesson, now))
    .sort((a, b) => a.lesson.progress!.dueAt!.localeCompare(b.lesson.progress!.dueAt!));
  const active = joined
    .filter((l) => l.lesson.progress?.inProgress)
    .sort((a, b) => b.lesson.progress!.lastAt.localeCompare(a.lesson.progress!.lastAt));
  return (
    review[0] ??
    active[0] ??
    joined.find((l) => !l.lesson.progress?.completed) ??
    all.find((l) => !l.lesson.progress?.completed) ??
    all[0]
  );
}
export function dateLabel(timestamp: string) {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: 'numeric',
    month: 'numeric'
  }).format(new Date(timestamp));
}

/** Let a Vietnamese learner find “Địa lý” with a plain keyboard. */
export function searchKey(text: string) {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('đ', 'd')
    .replace(/\s+/g, ' ');
}
