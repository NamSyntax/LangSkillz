import { json, type RequestHandler } from '@sveltejs/kit';
import { z } from 'zod';
import { perform } from '../../../lib/server/practice';
import { command, PracticeError, type Command } from '../../../lib/server/practice/engine';

const headers = { 'cache-control': 'private, no-store' };
const reject = (status: number, message: string) => json({ message }, { status, headers });
const maxBytes = 4096;

// Bound chunked requests too. Do not rely on Content-Length being present.
async function readBody(request: Request): Promise<string | null> {
  if (Number(request.headers.get('content-length')) > maxBytes) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const bytes = new Uint8Array(maxBytes);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return new TextDecoder().decode(bytes.subarray(0, length));
      if (length + value.byteLength > maxBytes) {
        await reader.cancel();
        return null;
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
}

async function respond(user: string, data: Command | { runId: string }) {
  try {
    return json(await perform(user, data), { headers });
  } catch (error) {
    if (error instanceof PracticeError) return reject(error.status, error.message);
    throw error;
  }
}

export const GET: RequestHandler = ({ locals, url }) => {
  if (!locals.user) return reject(401, 'Cần đăng nhập để luyện tập.');
  const id = z.uuid().safeParse(url.searchParams.get('runId'));
  if (!id.success) return reject(400, 'Mã lượt học không hợp lệ.');
  return respond(locals.user.id, { runId: id.data });
};

export const POST: RequestHandler = async ({ locals, request, url }) => {
  if (!locals.user) return reject(401, 'Cần đăng nhập để luyện tập.');
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return reject(403, 'Nguồn yêu cầu không hợp lệ.');
  if (
    request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json'
  )
    return reject(415, 'Cần gửi dữ liệu JSON.');
  const body = await readBody(request);
  if (body === null) return reject(413, 'Dữ liệu gửi quá lớn.');
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return reject(400, 'JSON không hợp lệ.');
  }
  const parsed = command.safeParse(data);
  if (!parsed.success) return reject(422, 'Kiểm tra lại thông tin câu trả lời.');
  return respond(locals.user.id, parsed.data);
};
