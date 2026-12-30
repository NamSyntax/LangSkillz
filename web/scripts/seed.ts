import { sql } from 'drizzle-orm';
import { courses } from '../src/lib/server/content/bank.ts';
import { db, pool } from '../src/lib/server/db.ts';

try {
  const count = await db.transaction(async (tx) => {
    let created = 0;
    for (const course of courses) {
      const inserted = await tx.execute(sql`
        INSERT INTO courses (id, title, subject, description, art, published, created_at)
        VALUES (${course.id}, ${course.title}, ${course.subject}, ${course.description},
                ${course.art}, true, clock_timestamp())
        ON CONFLICT (id) DO NOTHING RETURNING id
      `);
      // The catalog ships as a snapshot. Never rewrite a published lesson or an author's course.
      if (!inserted.rowCount) continue;
      created++;
      for (const [index, { id, content }] of course.lessons.entries()) {
        await tx.execute(sql`
          INSERT INTO lessons (id, course_id, title, position, published_revision)
          VALUES (${id}, ${course.id}, ${content.title}, ${index + 1}, 1)
        `);
        await tx.execute(sql`
          INSERT INTO revisions (lesson_id, revision, content)
          VALUES (${id}, 1, ${JSON.stringify(content)}::jsonb)
        `);
      }
    }
    return created;
  });
  console.log('Số khóa học mẫu mới thêm:', count);
} finally {
  await pool.end();
}
