import type { Activity, Course, Lesson } from '../contracts';
import { pool } from './db';
import { progress } from './practice/index';

/** One catalog query. No lesson content or draft material is sent to the browser. */
export async function catalog(userId: string): Promise<Course[]> {
  const [rows, history] = await Promise.all([
    pool.query<Omit<Course, 'lessons'> & { lessonId: string; lessonTitle: string }>(
      `
      SELECT c.id,c.title,c.description,c.art,c.subject,
             COALESCE(e.active,false) AS joined,
             l.id AS "lessonId",l.title AS "lessonTitle"
      FROM courses c JOIN lessons l ON l.course_id=c.id
      LEFT JOIN enrollments e ON e.course_id=c.id AND e.user_id=$1
      WHERE c.published AND l.published_revision IS NOT NULL
      ORDER BY array_position(ARRAY['numbers','math','science','code','earth','books'], c.id),
               c.created_at DESC,c.id,l.position,l.id`,
      [userId]
    ),
    progress(userId)
  ]);
  const byId = new Map<string, Course>();
  const stats = new Map(history.map((p) => [p.lessonId, p]));
  for (const { lessonId, lessonTitle, ...course } of rows.rows) {
    const match = byId.get(course.id) ?? { ...course, lessons: [] as Lesson[] };
    match.lessons.push({ id: lessonId, title: lessonTitle, progress: stats.get(lessonId) });
    byId.set(course.id, match);
  }
  return [...byId.values()];
}

export async function activity(userId: string) {
  const result = await pool.query<Activity>(
    `
    SELECT to_char(a.submitted_at AT TIME ZONE 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD') AS date,
           count(*)::int AS total, count(*) FILTER(WHERE a.correct)::int AS correct
    FROM practice_runs r JOIN practice_steps s ON s.run_id=r.id
    JOIN practice_attempts a ON a.step_id=s.id
    WHERE r.user_id=$1 AND a.answer <> '"skip"'::jsonb
    GROUP BY 1 ORDER BY 1 DESC`,
    [userId]
  );
  return result.rows;
}
