import { json, type RequestHandler } from '@sveltejs/kit';
import { pool } from '../../../lib/server/db';

const headers = { 'cache-control': 'no-store' };

// Readiness includes connectivity, permissions and the latest migration.
// This endpoint must not create guest accounts on each probe.
export const GET: RequestHandler = async () => {
  try {
    await pool.query('SELECT target FROM daily_goals LIMIT 0');
    return json({ ready: true }, { headers });
  } catch {
    return json({ ready: false }, { status: 503, headers });
  }
};
