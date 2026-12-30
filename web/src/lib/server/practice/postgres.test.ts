import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import sample from '../../../../../docs/vi-du/bai-giam-gia.json' with { type: 'json' };
import type { PracticeState } from '../../contracts';
import type { Answer } from './engine';
import { lessonProgress, recentMistakes } from './history';
import { practice } from './service';

const url = process.env.PRACTICE_TEST_DATABASE_URL;

describe.skipIf(!url)('Practice on PostgreSQL', () => {
  // A unique, isolated search path keeps concurrent suites and development data separate.
  const schema = 'practice_test_' + randomUUID().replaceAll('-', '');
  const pool = new Pool({ connectionString: url, options: '-c search_path=' + schema });
  const db = drizzle(pool);
  const user = randomUUID();
  const other = randomUUID();
  let lessonId: string;
  const open = (mode: 'resume' | 'replay' | 'review' = 'resume') =>
    practice(db, user, { lessonId, mode });
  const send = ({ runId, stepId }: PracticeState, answer: Answer | 'next') =>
    practice(db, user, { runId, stepId, answer });
  const get = ({ runId }: PracticeState) => practice(db, user, { runId });

  beforeAll(async () => {
    await pool.query(`CREATE SCHEMA ${schema}`);
    const { rows } = await pool.query('SELECT current_schema AS name');
    if (rows[0].name !== schema) throw new Error('Test schema is not isolated');
    for (const file of (await readdir('drizzle')).filter((f) => /^\d+_.*\.sql$/.test(f)).sort()) {
      await pool.query(await readFile('drizzle/' + file, 'utf8'));
    }
    await pool.query(
      `INSERT INTO "user"(id,name,email) VALUES ($1,'A','a@example.test'),($2,'B','b@example.test')`,
      [user, other]
    );
  });
  afterAll(async () => {
    try {
      await pool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    } finally {
      await pool.end();
    }
  });

  async function publish(revision: number, content: typeof sample) {
    await pool.query('INSERT INTO revisions(lesson_id,revision,content) VALUES ($1,$2,$3)', [
      lessonId,
      revision,
      content
    ]);
    await pool.query('UPDATE lessons SET published_revision=$2 WHERE id=$1', [lessonId, revision]);
  }

  beforeEach(async () => {
    lessonId = randomUUID();
    await pool.query(
      `INSERT INTO courses(id,title,subject,description,art,published) VALUES ($1,'Math','Math','Test','book',true)`,
      [lessonId]
    );
    await pool.query(`INSERT INTO lessons(id,course_id,title,position) VALUES ($1,$1,'Intro',1)`, [
      lessonId
    ]);
    await publish(1, sample);
  });

  it('serializes double starts, duplicate submissions, next, and tab conflicts', async () => {
    const [a, b] = await Promise.all([open(), open()]);
    expect(a).toEqual(b);
    expect(await get(a)).toEqual(a);
    await expect(send(a, 'next')).rejects.toMatchObject({ status: 409 });
    await expect(send(a, ['unrelated'])).rejects.toMatchObject({ status: 422 });
    const [first, duplicate] = await Promise.all([send(a, ['j1']), send(b, ['j1'])]);
    expect(first).toEqual(duplicate);
    expect(await get(a)).toEqual(first);
    expect(first).toMatchObject({
      total: 1,
      stage: 'feedback',
      feedback: { correct: false, given: '$30' }
    });
    await expect(send(b, ['j2'])).rejects.toMatchObject({ status: 409 });
    const [probe, second] = await Promise.all([send(a, 'next'), send(b, 'next')]);
    expect(probe).toEqual(second);
    expect(probe.item?.key).toBe('by');
    expect(await send(a, ['j1'])).toEqual(probe);
    expect((await lessonProgress(db, user)).find((p) => p.lessonId === lessonId)?.total).toBe(1);
    const outcomes = await Promise.allSettled([send(probe, ['b1']), send(probe, ['b2'])]);
    expect(outcomes.filter((o) => o.status === 'fulfilled')).toHaveLength(1);
    expect(outcomes.find((o) => o.status === 'rejected')).toMatchObject({
      reason: { status: 409 }
    });
  });

  it('checks enrollment, owner and publication on every access', async () => {
    const a = await open();
    const { runId, stepId } = a;
    await expect(practice(db, other, { runId })).rejects.toMatchObject({ status: 404 });
    await expect(practice(db, other, { runId, stepId, answer: ['j1'] })).rejects.toMatchObject({
      status: 404
    });
    await pool.query('UPDATE enrollments SET active=false WHERE user_id=$1 AND course_id=$2', [
      user,
      lessonId
    ]);
    await expect(get(a)).rejects.toMatchObject({ status: 404 });
    await expect(send(a, ['j1'])).rejects.toMatchObject({ status: 404 });
    expect(await open()).toEqual(a);
    await pool.query('UPDATE courses SET published=false WHERE id=$1', [lessonId]);
    await expect(get(a)).rejects.toMatchObject({ status: 404 });
    await expect(open('replay')).rejects.toMatchObject({ status: 404 });
    expect(await lessonProgress(db, other)).toEqual([]);
    expect(await recentMistakes(db, other)).toEqual([]);
  });

  it('holds solutions until allowed and preserves the first schedule and pinned revision', async () => {
    const a = await open();
    const newContent = structuredClone(sample);
    newContent.items[0].prompt = 'New prompt';
    newContent.items[0].solution.accepted_ids = ['j1'];
    await publish(2, newContent);
    const first = await send(a, ['j1']);
    expect(first.feedback).toMatchObject({ correct: false });
    expect(first.feedback?.answer).toBeUndefined();
    const mistake = async () =>
      (await recentMistakes(db, user)).find((m) => m.lessonId === lessonId);
    expect(await mistake()).toMatchObject({
      given: '$30',
      answer: null,
      explanation: null,
      recovery: null
    });
    const probe = await send(first, 'next');
    const feedback = await send(probe, 'skip');
    expect(feedback.feedback?.detail).toContain('120 USD');
    const bag = await send(feedback, 'next');
    const done = await send(await send(bag, 60), 'next');
    expect(done).toMatchObject({
      stage: 'complete',
      correct: 1,
      total: 2,
      item: null,
      feedback: null
    });
    expect(await mistake()).toMatchObject({ given: '$30', answer: '$120', recovery: 'retry' });
    expect(await open()).toEqual(done);
    const replay = await open('replay');
    expect(replay.item?.prompt).toBe('New prompt');
    expect((await send(replay, ['j1'])).dueAt).toBe(first.dueAt);
    const row = (await lessonProgress(db, user)).find((p) => p.lessonId === lessonId);
    expect(row).toMatchObject({
      completed: true,
      inProgress: true,
      total: 3,
      reviewed: false,
      dueAt: first.dueAt
    });
  });

  it('opens one reserved item at day 7, resumes it, and never reissues it', async () => {
    const first = await send(await open(), ['j2']);
    const retry = await send(first, 'next');
    expect(retry.item?.key).toBe('bag');
    await send(await send(retry, 59), 'next');
    const { rows } = await pool.query(
      `SELECT
      (due_at AT TIME ZONE 'Asia/Ho_Chi_Minh') = ((submitted_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 7) AS scheduled
      FROM practice_reviews q JOIN practice_steps s ON s.run_id=q.first_run_id AND s.position=1
      JOIN practice_attempts a ON a.step_id=s.id WHERE q.user_id=$1 AND q.lesson_id=$2`,
      [user, lessonId]
    );
    expect(rows[0].scheduled).toBe(true);
    await expect(open('review')).rejects.toMatchObject({ status: 409 });
    await pool.query(
      `UPDATE practice_reviews SET due_at=due_at-interval '7 days' WHERE user_id=$1 AND lesson_id=$2`,
      [user, lessonId]
    );
    const [a, b] = await Promise.all([open('review'), open('review')]);
    expect(a).toEqual(b);
    expect(a).toMatchObject({ mode: 'review', stage: 'question', item: { key: 'pass' } });
    expect(a.item).not.toHaveProperty('solution');
    expect(await open()).toEqual(a);
    await expect(get(first)).rejects.toMatchObject({ status: 409 });
    const grade = await send(a, 51);
    expect(grade).toMatchObject({
      correct: 1,
      total: 1,
      feedback: { correct: true, answer: '51 USD' }
    });
    const pending = (await lessonProgress(db, user)).find((p) => p.lessonId === lessonId);
    expect(pending).toMatchObject({ inProgress: true, reviewed: true, dueAt: null });
    expect(await open()).toEqual(grade);
    const done = await send(grade, 'next');
    expect(done).toMatchObject({ stage: 'complete', dueAt: null });
    expect(await open('review')).toEqual(done);
    const mistake = (await recentMistakes(db, user)).find((m) => m.lessonId === lessonId);
    expect(mistake).toMatchObject({ recovery: 'review', given: '59 USD' });
    const row = (await lessonProgress(db, user)).find((p) => p.lessonId === lessonId);
    expect(row).toMatchObject({ completed: true, inProgress: false, reviewed: true, dueAt: null });
  });

  it('rejects a reserved question that a later revision already used for practice', async () => {
    const retry = await send(await send(await open(), ['j2']), 'next');
    await send(await send(retry, 60), 'next');
    const revision = structuredClone(sample);
    revision.items[0].key = revision.flow.start = 'pass';
    revision.items[4].key = revision.flow.review.reserved_item = 'new-pass';
    await publish(2, revision);
    await open('replay');
    await pool.query(
      `UPDATE practice_reviews SET due_at=due_at-interval '7 days' WHERE user_id=$1 AND lesson_id=$2`,
      [user, lessonId]
    );
    await expect(open('review')).rejects.toMatchObject({ status: 409 });
    const { rows } = await pool.query(
      'SELECT id FROM practice_runs WHERE lesson_id=$1 AND is_review',
      [lessonId]
    );
    expect(rows).toHaveLength(0);
  });
});
