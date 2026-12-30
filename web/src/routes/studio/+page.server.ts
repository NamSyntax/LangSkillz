import { error, fail, redirect } from '@sveltejs/kit';
import { randomUUID } from 'node:crypto';
import type { Actions, PageServerLoad } from './$types';
import { example, parseSource } from '../../lib/server/content/authoring';
import {
  metadata,
  ownedCourses,
  ownedLessons,
  readLesson,
  saveCourse,
  writeLesson
} from '../../lib/server/content/studio';

function param(url: URL, key: string) {
  const value = url.searchParams.get(key);
  if (value !== null && !/^[a-z0-9-]{1,80}$/.test(value)) error(404, 'Đường dẫn không hợp lệ.');
  return value;
}

export const load = (async ({ locals, url }) => {
  if (!locals.user || locals.user.isAnonymous) return { studio: null };

  const author = locals.user.id;
  const courses = await ownedCourses(author);
  const courseId = param(url, 'course');
  const lessonId = param(url, 'lesson');
  const course = courses.find((c) => c.id === courseId);
  if ((courseId && !course) || (lessonId && !course)) error(404, 'Không tìm thấy khóa học.');

  const lessons = course ? await ownedLessons(author, course.id) : [];
  const editor =
    course && lessonId
      ? lessonId === 'new'
        ? { content: example('s-' + randomUUID()), revision: null, token: '' }
        : await readLesson(author, course.id, lessonId)
      : null;
  if (lessonId && !editor) error(404, 'Không tìm thấy bài học.');
  return {
    studio: { courses, course, lessons, lessonId, editor, saved: url.searchParams.get('saved') }
  };
}) satisfies PageServerLoad;

export const actions = {
  default: async ({ locals, request, url }) => {
    if (!locals.user || locals.user.isAnonymous) error(403, 'Vui lòng đăng nhập để soạn bài.');
    const author = locals.user.id;
    const course = param(url, 'course');
    const lesson = param(url, 'lesson');
    const body = await request.formData();
    const intent = body.get('intent');
    if (intent === 'course' && !lesson) {
      const parsed = metadata.safeParse(Object.fromEntries(body));
      if (!parsed.success)
        return fail(422, {
          source: undefined,
          message: 'Kiểm tra tên khóa, môn học, mô tả và hình minh họa.'
        });
      const id = await saveCourse(author, course, parsed.data);
      if (!id) error(404, 'Không tìm thấy khóa học.');
      redirect(303, '/studio?course=' + id + (course ? '&saved=course' : '&lesson=new'));
    }

    if (
      !course ||
      !lesson ||
      (intent !== 'draft' && intent !== 'publish' && intent !== 'preview')
    ) {
      error(400, 'Thao tác không hợp lệ.');
    }
    const source = body.get('source');
    if (typeof source !== 'string' || Buffer.byteLength(source) > 128 * 1024) {
      return fail(413, {
        source: undefined,
        message: 'Nhập một bài học có dung lượng tối đa 128 KB.'
      });
    }

    const token = String(body.get('token') ?? '');
    const result = parseSource(source);
    if (!result.content) return fail(422, { message: result.message, source, token });
    if (intent === 'preview') return { preview: result.content, token };

    const saved = await writeLesson(
      author,
      course,
      lesson,
      token,
      result.content,
      intent === 'publish'
    );
    if (saved === 'missing') error(404, 'Không tìm thấy bài học.');
    if (saved === 'stale') {
      return fail(409, {
        source,
        token,
        message:
          'Bài đã thay đổi ở cửa sổ khác. Sao chép JSON này rồi mở lại bài để đối chiếu trước khi lưu.'
      });
    }
    redirect(303, '/studio?course=' + course + '&lesson=' + saved.lesson + '&saved=' + intent);
  }
} satisfies Actions;
