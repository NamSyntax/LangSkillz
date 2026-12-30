import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

type Observation = {
  initialError: boolean;
  mature: boolean;
  onTime: boolean;
  independent: boolean;
  unavailable: boolean;
};

function totals(rows: Observation[]) {
  const returns = rows.filter((r) => r.onTime && !r.unavailable);
  return {
    mature: rows.length,
    returned: returns.length,
    independent: returns.filter((r) => r.independent).length,
    unavailable: rows.filter((r) => r.unavailable).length
  };
}

/**
 * A lesson owns one scenario across revisions. Its first entry submission fixes day 0.
 * Keep inactive courses in the cohort so leaving a course cannot improve the rate.
 */
export async function retention(db: NodePgDatabase, user: string, now = new Date()) {
  const { rows } = await db.execute<Observation>(sql`
    WITH observations AS (
      SELECT q.lesson_id, q.user_id, NOT initial.correct AS initial_error,
        (initial.submitted_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS day_zero,
        ${now.toISOString()}::timestamptz AS observed_at,
        review_step.issued_at, review_step.assisted_at,
        result.correct, result.answer, result.submitted_at,
        reserved.item->>'key' AS reserved_key, reserved.item->>'prompt' AS reserved_prompt
      FROM practice_reviews q
      JOIN practice_runs first_run ON first_run.id = q.first_run_id
        AND first_run.user_id = q.user_id AND first_run.lesson_id = q.lesson_id
      JOIN practice_steps entry ON entry.run_id = first_run.id AND entry.position = 1
      JOIN practice_attempts initial ON initial.step_id = entry.id
      JOIN revisions v ON v.lesson_id = q.lesson_id AND v.revision = first_run.revision
      LEFT JOIN LATERAL jsonb_array_elements(v.content->'items') reserved(item)
        ON reserved.item->>'key' = v.content#>>'{flow,review,reserved_item}'
      LEFT JOIN practice_runs review ON review.id = q.review_run_id AND review.is_review
        AND review.user_id = q.user_id AND review.lesson_id = q.lesson_id
      LEFT JOIN practice_steps review_step ON review_step.run_id = review.id AND review_step.position = 1
      LEFT JOIN practice_attempts result ON result.step_id = review_step.id
      WHERE q.user_id = ${user}
    )
    SELECT initial_error AS "initialError",
      (observed_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date >= day_zero + 10 AS mature,
      submitted_at IS NOT NULL AND
        (submitted_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - day_zero BETWEEN 7 AND 9 AS "onTime",
      correct IS TRUE AND answer <> '"skip"'::jsonb
        AND (assisted_at IS NULL OR assisted_at > submitted_at) AS independent,
      reserved_key IS NULL OR EXISTS (
        SELECT FROM practice_runs prior
        JOIN practice_steps s ON s.run_id = prior.id
        JOIN revisions version ON version.lesson_id = prior.lesson_id AND version.revision = prior.revision
        CROSS JOIN LATERAL jsonb_array_elements(version.content->'items') item
        WHERE prior.user_id = o.user_id AND prior.lesson_id = o.lesson_id AND NOT prior.is_review
          AND s.issued_at < least(o.issued_at, o.observed_at,
            (o.day_zero + 10)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
          AND item->>'key' = s.item_key
          AND (s.item_key = o.reserved_key OR lower(trim(item->>'prompt')) = lower(trim(o.reserved_prompt)))
      ) AS unavailable
    FROM observations o
  `);

  const closed = rows.filter((r) => r.mature);
  return {
    all: totals(closed),
    initiallyWrong: totals(closed.filter((r) => r.initialError)),
    waiting: rows.length - closed.length
  };
}
