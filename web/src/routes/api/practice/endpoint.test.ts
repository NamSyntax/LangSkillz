import { describe, expect, it } from 'vitest';
import type { RequestEvent } from '@sveltejs/kit';
import { GET, POST } from './+server';

function event(body = '', headers: Record<string, string> = {}, loggedIn = true) {
  const url = new URL('http://localhost/api/practice');
  return {
    locals: { user: loggedIn ? { id: 'learner' } : null },
    request: new Request(url, {
      method: 'POST',
      body,
      headers: { 'content-type': 'application/json', ...headers }
    }),
    url
  } as RequestEvent;
}

describe('Practice HTTP validation', () => {
  it('requires a server session for reads and writes', async () => {
    const anonymous = event('', {}, false);
    expect((await GET(anonymous)).status).toBe(401);
    expect((await POST(anonymous)).status).toBe(401);
  });
  it('rejects unsafe, oversized or malformed submissions before accessing storage', async () => {
    expect((await POST(event('{}', { origin: 'https://other.example' }))).status).toBe(403);
    expect((await POST(event('{}', { 'content-type': 'text/plain' }))).status).toBe(415);
    expect((await POST(event('x'.repeat(4097)))).status).toBe(413);
    expect((await POST(event('{'))).status).toBe(400);
    const res = await POST(
      event(JSON.stringify({ lessonId: 'demo', mode: 'resume', userId: 'other' }))
    );
    expect(res.status).toBe(422);
    expect(res.headers.get('cache-control')).toContain('no-store');
    expect((await GET(event())).status).toBe(400);
  });
});
