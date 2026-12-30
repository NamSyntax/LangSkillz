// Playwright starts this process. Never inherit the application's DATABASE_URL:
// publishing an exercise is a real write, even in browser tests.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { resolve } from 'node:path';
import { once } from 'node:events';
import { Client } from 'pg';

const target = new URL(
  process.env.PRACTICE_TEST_DATABASE_URL ||
    'postgresql://learnskillz@localhost:5489/postgres?host=' + encodeURIComponent(resolve('.local'))
);
const admin = new Client({ connectionString: target.href });
const schema = 'browser_' + randomBytes(12).toString('hex');
await admin.connect();
try {
  await admin.query('CREATE SCHEMA ' + schema);
  target.searchParams.set('options', '-c search_path=' + schema);
  const probe = new Client({ connectionString: target.href });
  await probe.connect();
  try {
    const { rows } = await probe.query('SELECT current_schema AS name');
    if (rows[0].name !== schema) throw new Error('Browser test schema is not isolated');
  } finally {
    await probe.end();
  }
  process.env.DATABASE_URL = target.href;
  for (const key of ['OIDC_ISSUER', 'OIDC_CLIENT_ID', 'OIDC_CLIENT_SECRET'])
    delete process.env[key];
  for (const task of ['migrate', 'seed']) {
    execFileSync(process.execPath, ['--import', 'tsx', 'scripts/' + task + '.ts'], {
      stdio: 'inherit'
    });
  }
  await import('../build/index.js');
  // adapter-node emits this after it finishes serving outstanding requests.
  await once(process, 'sveltekit:shutdown');
} finally {
  await admin.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE');
  await admin.end();
}
// Do not keep Playwright waiting for the application pool's idle timeout.
process.exit(0);
