import { error } from '@sveltejs/kit';
import { db } from '../../lib/server/db';
import { retention } from '../../lib/server/practice/retention';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user) error(401, 'Vui lòng tải lại để xem tiến độ.');
  return { retention: await retention(db, locals.user.id) };
};
