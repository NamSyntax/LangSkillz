import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { PracticeState } from '../../contracts';
import { scenarioSchema, type Scenario } from '../content/schema';
import {
  grade,
  itemFor,
  nextKey,
  PracticeError,
  sameAnswer,
  state,
  type Command,
  type Run,
  type Step
} from './engine';

type Tx = Pick<NodePgDatabase, 'execute'>;
type Start = Extract<Command, { lessonId: string }>;
type Submit = Extract<Command, { runId: string }>;
const unavailable = () => new PracticeError(404, 'Không tìm thấy bài hoặc lượt học này.');

// All operations on a learner/course lock the same enrollment, including simultaneous
// start requests before a run exists. Different learners never acquire each other's lock.
async function authorize(tx: Tx, user: string, request: Start | { runId: string }) {
  if ('mode' in request && request.mode !== 'review') {
    await tx.execute(sql`
      INSERT INTO enrollments (user_id, course_id, active)
      SELECT ${user}, course_id, true FROM lessons WHERE id = ${request.lessonId}
      ON CONFLICT (user_id, course_id) DO UPDATE SET active = true WHERE NOT enrollments.active
    `);
  }
  const target =
    'lessonId' in request
      ? sql`${request.lessonId}`
      : sql`
    (SELECT lesson_id FROM practice_runs WHERE id = ${request.runId} AND user_id = ${user})
  `;
  const {
    rows: [lesson]
  } = await tx.execute<{ id: string; revision: number }>(sql`
    SELECT l.id, l.published_revision AS revision
    FROM lessons l JOIN courses c ON c.id = l.course_id
    JOIN enrollments e ON e.course_id = c.id AND e.user_id = ${user}
    WHERE l.id = ${target} AND e.active AND c.published AND l.published_revision IS NOT NULL
    FOR UPDATE OF e
  `);
  if (!lesson) throw unavailable();
  return lesson;
}

async function issue(tx: Tx, runId: string, key: string, position: number) {
  await tx.execute(sql`
    INSERT INTO practice_steps (run_id, item_key, position) VALUES (${runId}, ${key}, ${position})
  `);
}

async function ensureUnseen(tx: Tx, user: string, lessonId: string, content: Scenario) {
  const item = itemFor(content, content.flow.review.reserved_item);
  const { rows } = await tx.execute(sql`
    SELECT 1 FROM practice_runs r
    JOIN practice_steps s ON s.run_id = r.id
    JOIN revisions v ON v.lesson_id = r.lesson_id AND v.revision = r.revision
    CROSS JOIN LATERAL jsonb_array_elements(v.content->'items') i
    WHERE r.user_id = ${user} AND r.lesson_id = ${lessonId} AND i->>'key' = s.item_key
      AND (s.item_key = ${item.key} OR lower(trim(i->>'prompt')) = lower(trim(${item.prompt})))
    LIMIT 1
  `);
  if (rows.length)
    throw new PracticeError(409, 'Chưa có câu ôn mới cho bài này. Bạn vẫn có thể luyện lại.');
}

async function start(tx: Tx, user: string, request: Start): Promise<string> {
  const { lessonId, mode } = request;
  let { revision } = await authorize(tx, user, request);
  const review = mode === 'review';
  if (review) {
    const {
      rows: [schedule]
    } = await tx.execute<{
      due: boolean;
      run_id: string | null;
      revision: number;
    }>(sql`
      SELECT q.due_at <= now() AS due, q.review_run_id AS run_id, r.revision
      FROM practice_reviews q JOIN practice_runs r ON r.id = q.first_run_id
      WHERE q.user_id = ${user} AND q.lesson_id = ${lessonId}
      FOR UPDATE OF q
    `);
    if (!schedule?.due) throw new PracticeError(409, 'Bài này chưa đến ngày ôn.');
    if (schedule.run_id) return schedule.run_id;
    revision = schedule.revision;
  } else {
    const {
      rows: [last]
    } = await tx.execute<{ id: string }>(sql`
      SELECT id FROM practice_runs WHERE user_id = ${user} AND lesson_id = ${lessonId}
        AND (completed_at IS NULL OR (${mode} = 'resume' AND NOT is_review))
      ORDER BY (completed_at IS NULL) DESC, is_review DESC, started_at DESC LIMIT 1
    `);
    if (last) return last.id;
  }

  const {
    rows: [version]
  } = await tx.execute<{ content: unknown }>(sql`
    SELECT content FROM revisions WHERE lesson_id = ${lessonId} AND revision = ${revision}
  `);
  if (!version) throw unavailable();
  const content = scenarioSchema.parse(version.content);
  if (review) await ensureUnseen(tx, user, lessonId, content);

  const {
    rows: [run]
  } = await tx.execute<{ id: string }>(sql`
    INSERT INTO practice_runs (user_id, lesson_id, revision, is_review)
    VALUES (${user}, ${lessonId}, ${revision}, ${review}) RETURNING id
  `);
  if (!run) throw unavailable();
  await issue(tx, run.id, review ? content.flow.review.reserved_item : content.flow.start, 1);
  if (review) {
    await tx.execute(sql`
      UPDATE practice_reviews SET review_run_id = ${run.id}
      WHERE user_id = ${user} AND lesson_id = ${lessonId}
    `);
  }
  return run.id;
}

async function loadRun(tx: Tx, user: string, id: string): Promise<{ run: Run; steps: Step[] }> {
  const {
    rows: [row]
  } = await tx.execute<{
    lesson_id: string;
    is_review: boolean;
    completed: boolean;
    content: unknown;
    due_at: string | null;
    review_active: boolean;
  }>(sql`
    SELECT r.lesson_id, r.is_review, r.completed_at IS NOT NULL AS completed, v.content,
           CASE WHEN review.completed_at IS NULL THEN q.due_at END AS due_at,
           review.id IS NOT NULL AND review.completed_at IS NULL AS review_active
    FROM practice_runs r JOIN revisions v ON v.lesson_id = r.lesson_id AND v.revision = r.revision
    LEFT JOIN practice_reviews q ON q.user_id = r.user_id AND q.lesson_id = r.lesson_id
    LEFT JOIN practice_runs review ON review.id = q.review_run_id
    WHERE r.id = ${id} AND r.user_id = ${user}
    FOR UPDATE OF r
  `);
  if (!row) throw unavailable();
  if (row.review_active && !row.is_review) {
    throw new PracticeError(409, 'Hãy hoàn thành câu ôn trước khi tiếp tục luyện tập.');
  }
  const { rows: steps } = await tx.execute<Step>(sql`
    SELECT s.id, s.item_key AS key, a.answer, a.correct
    FROM practice_steps s LEFT JOIN practice_attempts a ON a.step_id = s.id
    WHERE s.run_id = ${id} ORDER BY s.position
  `);
  return {
    run: {
      id,
      lessonId: row.lesson_id,
      review: row.is_review,
      completed: row.completed,
      content: scenarioSchema.parse(row.content),
      dueAt: row.due_at ? new Date(row.due_at).toISOString() : null
    },
    steps
  };
}

async function apply(tx: Tx, user: string, request: Submit, run: Run, steps: Step[]) {
  const step = steps.find((s) => s.id === request.stepId);
  if (!step) throw unavailable();
  const { answer } = request;
  const current = steps.at(-1);
  if (answer === 'next') {
    if (step.correct === null) throw new PracticeError(409, 'Hãy nộp đáp án trước khi tiếp tục.');
    // Re-delivery of an already processed advancement cannot consume the next step.
    if (step !== current || run.completed) return;
    const key = nextKey(run.content, step);
    if (key) await issue(tx, run.id, key, steps.length + 1);
    else await tx.execute(sql`UPDATE practice_runs SET completed_at = now() WHERE id = ${run.id}`);
    return;
  }
  if (step.answer !== null) {
    if (sameAnswer(step.answer, answer)) return;
    throw new PracticeError(409, 'Câu này đã được trả lời. Tải lại để tiếp tục.');
  }
  if (step !== current || run.completed) throw new PracticeError(409, 'Lượt trả lời đã kết thúc.');

  const item = itemFor(run.content, step.key);
  const correct = grade(item, answer);
  await tx.execute(sql`
    INSERT INTO practice_attempts (step_id, answer, correct)
    VALUES (${step.id}, ${JSON.stringify(answer)}::jsonb, ${correct})
  `);
  if (answer === 'skip') {
    await tx.execute(sql`UPDATE practice_steps SET assisted_at = now() WHERE id = ${step.id}`);
  }
  if (item.purpose === 'entry') {
    // Calendar days in the pilot's timezone, independent of the server's timezone.
    await tx.execute(sql`
      INSERT INTO practice_reviews (user_id, lesson_id, first_run_id, due_at)
      VALUES (${user}, ${run.lessonId}, ${run.id},
        ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + ${run.content.flow.review.after_days}::int)
          ::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
      ON CONFLICT (user_id, lesson_id) DO NOTHING
    `);
  }
}

export async function practice(
  db: NodePgDatabase,
  user: string,
  request: Command | { runId: string }
): Promise<PracticeState> {
  return db.transaction(async (tx) => {
    let id: string;
    if ('lessonId' in request) id = await start(tx, user, request);
    else {
      await authorize(tx, user, request);
      id = request.runId;
    }
    let { run, steps } = await loadRun(tx, user, id);
    if ('answer' in request) {
      await apply(tx, user, request, run, steps);
      ({ run, steps } = await loadRun(tx, user, id));
    }
    return state(run, steps);
  });
}
