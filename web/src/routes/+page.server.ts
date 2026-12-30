import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { pool } from '../lib/server/db';

const choices = [3, 5, 10, 15, 20];

export const load = (async ({ locals }) => {
  if (!locals.user) error(401, 'Hãy tải lại trang để bắt đầu phiên học.');
  const { rows } = await pool.query<{ target: number }>(
    'SELECT target FROM daily_goals WHERE user_id = $1',
    [locals.user.id]
  );
  return { dailyGoal: rows[0]?.target ?? 5, choices };
}) satisfies PageServerLoad;

export const actions = {
  default: async ({ request, locals }) => {
    if (!locals.user) error(401, 'Hãy tải lại trang để bắt đầu phiên học.');
    const data = await request.formData();
    const target = choices.find((n) => String(n) === data.get('goal'));
    if (!target || data.getAll('goal').length !== 1) {
      return fail(422, { message: 'Vui lòng chọn một mục tiêu trong danh sách.' });
    }

    await pool.query(
      `INSERT INTO daily_goals(user_id,target) VALUES ($1,$2)
       ON CONFLICT (user_id) DO UPDATE SET target = excluded.target`,
      [locals.user.id, target]
    );
    return { saved: true };
  }
} satisfies Actions;
