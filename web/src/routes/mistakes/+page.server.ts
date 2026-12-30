import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { mistakes } from '../../lib/server/practice/index';
export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.user) error(401);
  return { mistakes: await mistakes(locals.user.id) };
};
