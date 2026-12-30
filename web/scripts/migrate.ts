import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { pool } from '../src/lib/server/db.ts';

const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query("SELECT pg_advisory_xact_lock(hashtext('learnskillz:migrate'))");
  await client.query(
    'CREATE TABLE IF NOT EXISTS schema_migrations (name text primary key, checksum text not null, applied_at timestamptz default now())'
  );
  const files = (await readdir('drizzle')).filter((n) => /^\d+_.*\.sql$/.test(n)).sort();
  for (const name of files) {
    const sql = await readFile('drizzle/' + name, 'utf8');
    const checksum = createHash('sha256').update(sql).digest('hex');
    const { rows } = await client.query('SELECT checksum FROM schema_migrations WHERE name = $1', [
      name
    ]);
    if (rows.length) {
      if (rows[0].checksum !== checksum)
        throw Error('Migration changed after application: ' + name);
      continue;
    }
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations(name,checksum) VALUES($1,$2)', [
      name,
      checksum
    ]);
    console.log('Applied', name);
  }
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
  await pool.end();
}
