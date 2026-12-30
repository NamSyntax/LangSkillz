import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { LessonProgress, Mistake } from '../../contracts';
import { itemSchema } from '../content/schema';
import { describe, specificFeedback, type Answer } from './engine';

export async function lessonProgress(db: NodePgDatabase, user: string): Promise<LessonProgress[]> {
  const { rows } = await db.execute<LessonProgress>(sql`
    SELECT r.lesson_id AS "lessonId", true AS started,
      bool_or(NOT r.is_review AND a.step_id IS NOT NULL) AS completed,
      bool_or(r.completed_at IS NULL) AS "inProgress",
      CASE WHEN bool_or(r.is_review AND a.step_id IS NOT NULL) THEN NULL
           ELSE max(q.due_at) END AS "dueAt",
      bool_or(r.is_review AND a.step_id IS NOT NULL) AS reviewed,
      count(*) FILTER (WHERE a.correct)::int AS correct,
      count(*) FILTER (WHERE a.answer <> '"skip"'::jsonb)::int AS total,
      max(greatest(r.started_at, s.issued_at, a.submitted_at, r.completed_at)) AS "lastAt"
    FROM practice_runs r
    JOIN lessons l ON l.id = r.lesson_id AND l.published_revision IS NOT NULL
    JOIN courses c ON c.id = l.course_id AND c.published
    JOIN enrollments e ON e.course_id = c.id AND e.user_id = r.user_id AND e.active
    JOIN practice_steps s ON s.run_id = r.id
    LEFT JOIN practice_attempts a ON a.step_id = s.id
    LEFT JOIN practice_reviews q ON q.user_id = r.user_id AND q.lesson_id = r.lesson_id
    WHERE r.user_id = ${user}
    GROUP BY r.lesson_id ORDER BY "lastAt" DESC, r.lesson_id
  `);
  return rows.map((row) => ({
    ...row,
    lastAt: new Date(row.lastAt).toISOString(),
    dueAt: row.dueAt ? new Date(row.dueAt).toISOString() : null
  }));
}

export async function recentMistakes(db: NodePgDatabase, user: string): Promise<Mistake[]> {
  const { rows } = await db.execute<{
    lesson_id: string;
    item: unknown;
    given: Answer;
    at: string;
    hidden: boolean;
    recovery: Mistake['recovery'];
  }>(sql`
    WITH recent AS (
      SELECT r.lesson_id, r.revision, s.item_key, a.answer, a.submitted_at
      FROM practice_runs r JOIN practice_steps s ON s.run_id = r.id
      JOIN practice_attempts a ON a.step_id = s.id
      JOIN lessons l ON l.id = r.lesson_id AND l.published_revision IS NOT NULL
      JOIN courses c ON c.id = l.course_id AND c.published
      JOIN enrollments e ON e.course_id = c.id AND e.user_id = r.user_id AND e.active
      WHERE r.user_id = ${user} AND NOT a.correct AND a.answer <> '"skip"'::jsonb
      ORDER BY a.submitted_at DESC, s.id LIMIT 100
    ), successes AS (
      SELECT r.lesson_id, r.revision,
        max(a.submitted_at) FILTER (WHERE r.is_review) AS reviewed_at,
        max(a.submitted_at) FILTER (WHERE NOT r.is_review
          AND s.item_key = v.content->'flow'->>'after_explanation') AS retried_at
      FROM practice_runs r
      JOIN practice_steps s ON s.run_id = r.id
      JOIN practice_attempts a ON a.step_id = s.id
      JOIN revisions v ON v.lesson_id = r.lesson_id AND v.revision = r.revision
      WHERE r.user_id = ${user} AND a.correct AND s.assisted_at IS NULL
        AND r.lesson_id IN (SELECT lesson_id FROM recent)
      GROUP BY r.lesson_id, r.revision
    )
    SELECT m.lesson_id, i.item, m.answer AS given, m.submitted_at AS at,
      CASE WHEN ok.reviewed_at > m.submitted_at THEN 'review'
           WHEN ok.retried_at > m.submitted_at THEN 'retry' END AS recovery,
      EXISTS (SELECT FROM practice_runs active
              WHERE active.user_id = ${user} AND active.lesson_id = m.lesson_id
                AND active.completed_at IS NULL) AS hidden
    FROM recent m JOIN revisions v ON v.lesson_id = m.lesson_id AND v.revision = m.revision
    LEFT JOIN successes ok ON ok.lesson_id = m.lesson_id AND ok.revision = m.revision
    CROSS JOIN LATERAL jsonb_array_elements(v.content->'items') AS i(item)
    WHERE i.item->>'key' = m.item_key ORDER BY m.submitted_at DESC
  `);
  return rows.map((row) => {
    const item = itemSchema.parse(row.item);
    const explanation = [specificFeedback(item, row.given), item.solution.explanation]
      .filter(Boolean)
      .join(' ');
    return {
      lessonId: row.lesson_id,
      recovery: row.recovery,
      prompt: item.prompt,
      answer: row.hidden ? null : describe(item),
      explanation: row.hidden ? null : explanation,
      given: describe(item, row.given),
      at: new Date(row.at).toISOString()
    };
  });
}
