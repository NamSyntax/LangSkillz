import { building } from '$app/env';
import { error, type RequestEvent } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { parseSetCookieHeader, toCookieOptions } from 'better-auth/cookies';
import { auth } from './lib/server/auth';

async function createGuest(event: RequestEvent) {
  // Use the HTTP handler so anonymous sign-ins share Better Auth's rate limiter.
  // This is an in-process request and never sends browser cookies to another URL.
  const response = await auth.handler(
    new Request(new URL('/api/auth/sign-in/anonymous', event.url), {
      method: 'POST',
      headers: {
        host: event.url.host,
        origin: event.url.origin,
        'x-learnskillz-ip': event.getClientAddress(),
        'user-agent': event.request.headers.get('user-agent') ?? ''
      }
    })
  );
  if (response.status === 429) error(429, 'Vui lòng thử lại sau ít phút.');
  if (!response.ok) error(503, 'Chưa thể tạo phiên học thử.');
  for (const [name, attrs] of parseSetCookieHeader(response.headers.get('set-cookie') ?? '')) {
    event.cookies.set(name, attrs.value, { ...toCookieOptions(attrs), path: attrs.path ?? '/' });
  }
  const { user } = await response.json();
  return { id: user.id, name: user.name, email: '', isAnonymous: true };
}

export const handle: Handle = async ({ event, resolve }) => {
  event.locals.user = null;
  if (building) return resolve(event);

  const { request, url } = event;
  if (url.pathname.startsWith('/api/auth/')) {
    const headers = new Headers(request.headers);
    headers.set('x-learnskillz-ip', event.getClientAddress());
    return auth.handler(new Request(request, { headers }));
  }

  if (!event.route.id || url.pathname === '/api/health') return resolve(event);
  const accept = request.headers.get('accept') ?? '*/*';
  const session = await auth.api.getSession({ headers: request.headers });
  if (session) {
    const { id, name, email, isAnonymous } = session.user;
    event.locals.user = { id, name, email: isAnonymous ? '' : email, isAnonymous: !!isAnonymous };
  } else if (
    request.method === 'GET' &&
    !url.pathname.startsWith('/api/') &&
    (event.isDataRequest || accept.includes('text/html') || accept === '*/*')
  ) {
    event.locals.user = await createGuest(event);
  }

  const response = await resolve(event);
  if (event.locals.user) response.headers.set('cache-control', 'private, no-store');
  return response;
};
