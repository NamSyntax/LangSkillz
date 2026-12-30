import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { activity, catalog } from '../lib/server/dashboard';
import { calendar } from '../lib/study';

export const load: LayoutServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });
  const user = locals.user;
  if (!user) error(401, 'Hãy tải lại trang để bắt đầu phiên học.');
  const [courses, history] = await Promise.all([catalog(user.id), activity(user.id)]);
  const now = Date.now();
  return { user, courses, history, now, calendar: calendar(now, history), pathname: url.pathname };
};
