import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { existsSync, mkdirSync, chmodSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

if (existsSync('.env')) loadEnvFile();
if (process.env.DATABASE_URL) {
  console.log('Using external PostgreSQL.');
  process.exit(0);
}

const bin = resolve('node_modules/@embedded-postgres/linux-x64/native/bin');
const dir = resolve('.local');
if (!existsSync(join(bin, 'pg_ctl')) || process.getuid?.() === 0) {
  throw Error('Set DATABASE_URL or use the Linux x64 dev database as a non-root user.');
}
if (dir.length > 86 || /['"$`\\]/.test(dir))
  throw Error('Use a short project path or set DATABASE_URL.');
const data = join(dir, 'postgres');
const run = (tool, args) => execFileSync(join(bin, tool), args, { stdio: 'inherit' });
const control = (...args) => run('pg_ctl', ['-D', data, ...args]);
const stop = process.argv[2] === 'stop';
mkdirSync(dir, { recursive: true, mode: 0o700 });
chmodSync(dir, 0o700);
if (!existsSync(join(data, 'PG_VERSION'))) {
  if (stop) process.exit(0);
  run('initdb', [
    '-D',
    data,
    '-U',
    'learnskillz',
    '--no-locale',
    '-E',
    'UTF8',
    '--auth-local=trust',
    '--auth-host=reject'
  ]);
}
let running = true;
try {
  control('status');
} catch (err) {
  if (err.status !== 3) throw err;
  running = false;
}
if (stop && running) control('-m', 'fast', '-w', 'stop');
if (!stop && !running) {
  // Unix socket only, in a private directory. Never expose this local cluster over TCP.
  control('-l', join(dir, 'postgres.log'), '-o', `-k "${dir}" -p 5489 -h ''`, '-w', 'start');
}
