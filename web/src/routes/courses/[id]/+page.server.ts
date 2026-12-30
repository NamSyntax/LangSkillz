import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { pool } from '../../../lib/server/db';

export const load: PageServerLoad = async ({ parent, params }) => {
  const course = (await parent()).courses.find((c) => c.id === params.id);
  if (!course) error(404, 'Không tìm thấy khóa học.');
  return { course };
};
export const actions: Actions = {
  default: async ({ locals, request, params }) => {
    if (!locals.user) error(401);
    const active = (await request.formData()).get('active');
    if (active !== 'true' && active !== 'false') return fail(422, { invalid: true });
    const result = await pool.query(
      `
      INSERT INTO enrollments(user_id,course_id,active)
      SELECT $1,id,$3 FROM courses WHERE id=$2 AND published
      ON CONFLICT(user_id,course_id) DO UPDATE SET active=excluded.active`,
      [locals.user.id, params.id, active === 'true']
    );
    if (!result.rowCount) error(404);
    return { updated: true };
  }
};
