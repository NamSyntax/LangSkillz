import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { resolve } from 'node:path';

const connectionString = process.env.DATABASE_URL;
export const pool = new Pool({
  ...(connectionString
    ? { connectionString }
    : { host: resolve('.local'), database: 'postgres', user: 'learnskillz', port: 5489 }),
  max: 10,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 5000
});
export const db = drizzle(pool);
