import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { db, pool } from '../db';
import { editToken, snapshot } from './authoring';
import { scenarioSchema, type Scenario } from './schema';

const text = (limit: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(limit)
    .refine((value) => value.isWellFormed() && !value.includes('\0'));
export const metadata = z.object({
  title: text(100),
  subject: text(40),
  description: text(500),
  art: z.enum(['jacket', 'math', 'science', 'code', 'earth', 'books'])
});

export async function ownedCourses(user: string) {
  return (
    await pool.query<z.infer<typeof metadata> & { id: string; published: boolean }>(
      `
    SELECT id,title,subject,description,art,published FROM courses
    WHERE author_id = $1 ORDER BY created_at DESC, id`,
      [user]
    )
  ).rows;
}

export async function ownedLessons(user: string, course: string) {
  return (
    await pool.query<{
      id: string;
      title: string;
      revision: number | null;
      draft: boolean;
    }>(
      `
    SELECT l.id,COALESCE(l.draft->>'title',l.title) AS title,
           l.published_revision AS revision,l.draft IS NOT NULL AS draft
    FROM lessons l JOIN courses c ON c.id=l.course_id
    WHERE c.id=$1 AND c.author_id=$2 ORDER BY l.position,l.id`,
      [course, user]
    )
  ).rows;
}

export async function saveCourse(user: string, id: string | null, data: z.infer<typeof metadata>) {
  const { title, subject, description, art } = data;
  const result = id
    ? await pool.query<{ id: string }>(
        `
        UPDATE courses SET title=$1,subject=$2,description=$3,art=$4
        WHERE id=$5 AND author_id=$6 RETURNING id`,
        [title, subject, description, art, id, user]
      )
    : await pool.query<{ id: string }>(
        `
        INSERT INTO courses (title,subject,description,art,id,author_id)
        VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
        [title, subject, description, art, randomUUID(), user]
      );
  return result.rows[0]?.id;
}

type StoredLesson = {
  revision: number | null;
  draft: unknown;
  content: unknown;
};

export async function readLesson(user: string, course: string, id: string) {
  const result = await pool.query<StoredLesson>(
    `
    SELECT l.published_revision AS revision,l.draft,r.content
    FROM courses c JOIN lessons l ON l.course_id=c.id
    LEFT JOIN revisions r ON r.lesson_id=l.id AND r.revision=l.published_revision
    WHERE c.author_id=$1 AND c.id=$2 AND l.id=$3`,
    [user, course, id]
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    content: scenarioSchema.parse(row.draft ?? row.content),
    token: editToken(row.revision, row.draft),
    revision: row.revision
  };
}

export async function writeLesson(
  user: string,
  course: string,
  id: string,
  token: string,
  input: Scenario,
  publish: boolean
) {
  return db.transaction(async (tx) => {
    // Serializing writers per course protects both display positions and revision numbers.
    const owned = await tx.execute(sql`
      SELECT id FROM courses WHERE id=${course} AND author_id=${user} FOR UPDATE
    `);
    if (!owned.rowCount) return 'missing';

    let previous: Scenario | null = null;
    const isNew = id === 'new';
    const lesson = isNew ? randomUUID() : id;
    if (!isNew) {
      const existing = await tx.execute<StoredLesson>(sql`
        SELECT l.published_revision AS revision, l.draft, r.content FROM lessons l
        LEFT JOIN revisions r ON r.lesson_id=l.id AND r.revision=l.published_revision
        WHERE l.id=${lesson} AND l.course_id=${course} FOR UPDATE OF l
      `);
      const row = existing.rows[0];
      if (!row) return 'missing';
      if (editToken(row.revision, row.draft) !== token) return 'stale';
      if (row.revision) previous = scenarioSchema.parse(row.content);
    }

    const content = snapshot(input, previous);
    const json = JSON.stringify(content);
    const revision = content.scenario_revision;
    if (isNew) {
      await tx.execute(sql`
        INSERT INTO lessons (id,course_id,title,position)
        SELECT ${lesson},${course},${content.title},COALESCE(max(position),0)+1
        FROM lessons WHERE course_id=${course}
      `);
    }
    if (publish) {
      await tx.execute(sql`
        INSERT INTO revisions (lesson_id,revision,content)
        VALUES (${lesson},${revision},${json}::jsonb)
      `);
      await tx.execute(sql`
        UPDATE lessons SET title=${content.title},published_revision=${revision},draft=NULL
        WHERE id=${lesson} AND course_id=${course}
      `);
      await tx.execute(
        sql`UPDATE courses SET published=true WHERE id=${course} AND author_id=${user}`
      );
    } else {
      await tx.execute(sql`
        UPDATE lessons SET draft=${json}::jsonb WHERE id=${lesson} AND course_id=${course}
      `);
    }
    return { lesson };
  });
}
