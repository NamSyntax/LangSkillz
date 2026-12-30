import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { example } from './authoring';

const url = process.env.PRACTICE_TEST_DATABASE_URL;

describe.skipIf(!url)('Studio on PostgreSQL', () => {
  const schema = 'studio_test_' + randomUUID().replaceAll('-', '');
  const pool = new Pool({ connectionString: url, options: '-c search_path=' + schema });
  const author = randomUUID();
  const other = randomUUID();
  const metadata = {
    title: 'Chuyến đi',
    subject: 'Toán',
    description: 'Thời gian',
    art: 'books'
  } as const;
  let studio: typeof import('./studio');

  beforeAll(async () => {
    await pool.query('CREATE SCHEMA ' + schema);
    expect((await pool.query('SELECT current_schema AS name')).rows[0].name).toBe(schema);
    for (const f of (await readdir('drizzle')).filter((f) => /^\d+_.*\.sql$/.test(f)).sort()) {
      await pool.query(await readFile('drizzle/' + f, 'utf8'));
    }
    await pool.query(
      `INSERT INTO "user"(id,name,email) VALUES ($1,'A','a@example.test'),($2,'B','b@example.test')`,
      [author, other]
    );
    vi.doMock('../db', () => ({ db: drizzle(pool), pool }));
    studio = await import('./studio');
  });
  afterAll(async () => {
    vi.doUnmock('../db');
    try {
      await pool.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE');
    } finally {
      await pool.end();
    }
  });

  it('isolates courses with identical titles and unpublished drafts', async () => {
    const first = await studio.saveCourse(author, null, metadata);
    const second = await studio.saveCourse(other, null, metadata);
    expect(first).not.toBe(second);
    const draft = await studio.writeLesson(author, first, 'new', '', example('train'), false);
    if (typeof draft === 'string') throw Error(draft);
    expect(await studio.ownedLessons(other, first)).toEqual([]);
    expect(await studio.saveCourse(other, first, metadata)).toBeUndefined();
    expect(await studio.readLesson(other, first, draft.lesson)).toBeNull();
    expect(await studio.readLesson(other, second, draft.lesson)).toBeNull();
    for (const course of [first, second]) {
      expect(
        await studio.writeLesson(other, course, draft.lesson, '', example('train'), true)
      ).toBe('missing');
    }
    expect((await studio.ownedCourses(author)).find((c) => c.id === first)?.published).toBe(false);
    expect(await studio.ownedLessons(author, first)).toMatchObject([
      { draft: true, revision: null }
    ]);
  });

  it('publishes exactly one snapshot from competing tabs and never edits v1', async () => {
    const id = await studio.saveCourse(author, null, metadata);
    const initial = example('train');
    const published = await studio.writeLesson(author, id, 'new', '', initial, true);
    if (typeof published === 'string') throw Error(published);
    const { lesson } = published;
    const first = await studio.readLesson(author, id, lesson);
    if (!first) throw Error('Missing release');
    const source = { ...initial, title: 'Ngày mai' };
    await studio.writeLesson(author, id, lesson, first.token, source, false);
    const draft = await studio.readLesson(author, id, lesson);
    if (!draft) throw Error('Missing draft');
    expect(
      (await pool.query('SELECT title FROM lessons WHERE id=$1', [lesson])).rows[0].title
    ).toBe(initial.title);
    const submit = () => studio.writeLesson(author, id, lesson, draft.token, source, true);
    const results = await Promise.all([submit(), submit()]);
    expect(results).toContain('stale');
    expect(results).toContainEqual({ lesson });
    expect(await studio.ownedLessons(author, id)).toMatchObject([{ draft: false, revision: 2 }]);
    expect(
      (
        await pool.query(
          "SELECT content->>'title' AS title FROM revisions WHERE lesson_id=$1 ORDER BY revision",
          [lesson]
        )
      ).rows
    ).toEqual([{ title: initial.title }, { title: source.title }]);
  });
});
