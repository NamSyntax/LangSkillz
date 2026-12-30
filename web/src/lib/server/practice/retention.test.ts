import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import sample from '../../../../../docs/vi-du/bai-giam-gia.json' with { type: 'json' };
import { retention } from './retention';

const url = process.env.PRACTICE_TEST_DATABASE_URL;
const day7 = '2025-06-08T00:00:00+07:00';
const day9 = '2025-06-10T23:59:59.999+07:00';
const day10 = '2025-06-11T00:00:00+07:00';

describe.skipIf(!url)('Day 7–9 statistics on PostgreSQL', () => {
  const schema = 'retention_' + randomUUID().replaceAll('-', '');
  const pool = new Pool({ connectionString: url, options: '-c search_path=' + schema });
  const db = drizzle(pool);
  beforeAll(async () => {
    await pool.query(`CREATE SCHEMA ${schema}`);
    const { rows } = await pool.query('SELECT current_schema AS name');
    if (rows[0].name !== schema) throw new Error('Test schema is not isolated');
    for (const file of (await readdir('drizzle')).filter((f) => /^\d+_.*\.sql$/.test(f)).sort()) {
      await pool.query(await readFile('drizzle/' + file, 'utf8'));
    }
    await pool.query(`
      INSERT INTO "user"(id,name,email)
        SELECT id,id,id||'@example.test' FROM unnest(ARRAY['boundaries','help','missing','other']) id;
      INSERT INTO courses(id,title,subject,description,art,published)
        VALUES ('math','Math','Math','Test','book',true);
    `);
  });
  afterAll(async () => {
    try {
      await pool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    } finally {
      await pool.end();
    }
  });

  async function lesson(
    user: string,
    opts: {
      at?: string;
      outcome?: 'correct' | 'wrong' | 'skip' | 'opened';
      assisted?: boolean;
      initialError?: boolean;
      initial?: string;
      missing?: boolean;
    }
  ) {
    const id = randomUUID();
    const first = opts.initial ?? '2025-06-01 23:59:00+07';
    const run = randomUUID();
    const review = opts.at ? randomUUID() : null;
    await pool.query(
      "INSERT INTO lessons(id,course_id,title,position) VALUES ($1,'math','Lesson',1)",
      [id]
    );
    await pool.query('INSERT INTO revisions(lesson_id,revision,content) VALUES ($1,1,$2)', [
      id,
      sample
    ]);
    await pool.query(
      `
      WITH created AS (
        INSERT INTO practice_runs(id,user_id,lesson_id,revision,completed_at)
        VALUES ($1,$2,$3,1,$4) RETURNING id
      ), issued AS (
        INSERT INTO practice_steps(run_id,position,item_key,issued_at)
        SELECT id,1,'jacket',$4 FROM created RETURNING id
      )
      INSERT INTO practice_attempts(step_id,answer,correct,submitted_at)
      SELECT id,'["j2"]',$5,$4 FROM issued`,
      [run, user, id, first, !opts.initialError]
    );
    if (review) {
      // Feedback may still be open. Only an actual answer or explicit skip counts.
      await pool.query(
        `
        WITH created AS (
          INSERT INTO practice_runs(id,user_id,lesson_id,revision,is_review)
          VALUES ($1,$2,$3,1,true) RETURNING id
        ), issued AS (
          INSERT INTO practice_steps(run_id,position,item_key,issued_at,assisted_at)
          SELECT id,1,'pass',$4,CASE WHEN $5 THEN $4::timestamptz END FROM created RETURNING id
        )
        INSERT INTO practice_attempts(step_id,answer,correct,submitted_at)
        SELECT id,$6::jsonb,$7,$4 FROM issued WHERE $8`,
        [
          review,
          user,
          id,
          opts.at,
          opts.assisted || opts.outcome === 'skip',
          opts.outcome === 'skip' ? '"skip"' : '51',
          opts.outcome === 'correct',
          opts.outcome !== 'opened'
        ]
      );
    }
    if (opts.missing) {
      await pool.query(
        `INSERT INTO practice_steps(run_id,position,item_key,issued_at)
        VALUES ($1,2,'pass',$2)`,
        [run, first]
      );
    }
    await pool.query(
      `
      INSERT INTO practice_reviews(user_id,lesson_id,first_run_id,review_run_id,due_at)
      VALUES ($1,$2,$3,$4,$5)`,
      [user, id, run, review, day7]
    );
  }

  it('closes only at midnight on day 10 in Vietnam and includes both ends of the review window', async () => {
    await lesson('boundaries', { at: day7, outcome: 'correct', initialError: true });
    await lesson('boundaries', { at: day9, outcome: 'correct' });
    await lesson('boundaries', { at: '2025-06-07 23:59:59+07', outcome: 'correct' });
    await lesson('boundaries', { at: day10, outcome: 'correct' });
    await lesson('boundaries', { initial: '2025-06-02 00:00:00+07' });
    await lesson('other', { at: day7, outcome: 'correct' });
    const before = await retention(db, 'boundaries', new Date(day9));
    expect(before.waiting).toBe(5);
    expect(before.all.mature).toBe(0);
    const after = await retention(db, 'boundaries', new Date(day10));
    expect(after.waiting).toBe(1);
    expect(after.all).toEqual({ mature: 4, returned: 2, independent: 2, unavailable: 0 });
    expect(after.initiallyWrong).toEqual({
      mature: 1,
      returned: 1,
      independent: 1,
      unavailable: 0
    });
  });

  it('counts assisted, skipped and incorrect reviews as returns but not passive visits', async () => {
    await lesson('help', { at: day7, outcome: 'correct', assisted: true });
    await lesson('help', { at: day7, outcome: 'skip' });
    await lesson('help', { at: day9, outcome: 'wrong' });
    await lesson('help', { at: day7, outcome: 'opened' });
    await lesson('help', {});
    const result = await retention(db, 'help', new Date(day10));
    expect(result.all).toEqual({ mature: 5, returned: 3, independent: 0, unavailable: 0 });
  });

  it('keeps missing new questions in the mature denominator and reports them separately', async () => {
    await lesson('missing', { missing: true });
    const result = await retention(db, 'missing', new Date(day10));
    expect(result.all).toEqual({ mature: 1, returned: 0, independent: 0, unavailable: 1 });
    expect((await retention(db, 'unrelated', new Date(day10))).all.mature).toBe(0);
  });
});
