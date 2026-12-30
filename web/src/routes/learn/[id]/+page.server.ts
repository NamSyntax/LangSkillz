import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = async ({ parent, params, url }) => {
  const { courses } = await parent();
  const course = courses.find((c) => c.lessons.some((l) => l.id === params.id));
  const lesson = course?.lessons.find((l) => l.id === params.id);
  if (!course || !lesson) error(404, 'Bài học chưa được phát hành.');
  const mode = url.searchParams.get('mode');
  return { lesson, course, mode: mode === 'review' || mode === 'replay' ? mode : 'resume' };
};
