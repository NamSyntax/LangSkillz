import { randomBytes } from 'node:crypto';
import { building, dev } from '$app/env';
import { getRequestEvent } from '$app/server';
import { betterAuth } from 'better-auth';
import { anonymous, genericOAuth } from 'better-auth/plugins';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { devSecret } from './auth/dev-secret';
import { pool } from './db';

const { ORIGIN, BETTER_AUTH_SECRET, OIDC_ISSUER, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET } = process.env;
const production = !dev && !building;

if (production && (!BETTER_AUTH_SECRET || BETTER_AUTH_SECRET.length < 32)) {
  throw new Error('Set BETTER_AUTH_SECRET to a random secret of at least 32 characters.');
}
if (production && !ORIGIN) throw new Error('Set ORIGIN to the public URL of LearnSkillz.');

function checkedUrl(value: string) {
  const url = new URL(value);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) {
    throw new Error('ORIGIN and OIDC_ISSUER must use HTTPS except on loopback.');
  }
  return url;
}

function oidcPlugins() {
  if (building || !(OIDC_ISSUER || OIDC_CLIENT_ID || OIDC_CLIENT_SECRET)) return [];
  if (!OIDC_ISSUER || !OIDC_CLIENT_ID || !OIDC_CLIENT_SECRET) {
    throw new Error('Set OIDC_ISSUER, OIDC_CLIENT_ID and OIDC_CLIENT_SECRET together.');
  }
  const issuer = checkedUrl(OIDC_ISSUER).href.replace(/\/$/, '');
  return [
    genericOAuth({
      config: [
        {
          providerId: 'oidc',
          discoveryUrl: `${issuer}/.well-known/openid-configuration`,
          clientId: OIDC_CLIENT_ID,
          clientSecret: OIDC_CLIENT_SECRET,
          scopes: ['openid', 'profile', 'email'],
          requireIdTokenVerification: true,
          requireEmailVerification: true
        }
      ]
    })
  ];
}

const oidc = oidcPlugins();
export const oidcEnabled = oidc.length > 0;

export const auth = betterAuth({
  appName: 'LearnSkillz',
  database: pool,
  secret: BETTER_AUTH_SECRET || (dev ? devSecret() : randomBytes(32).toString('base64url')),
  baseURL: ORIGIN
    ? checkedUrl(ORIGIN).origin
    : {
        allowedHosts: ['localhost:*', '127.0.0.1:*', '[::1]:*'],
        protocol: 'http'
      },
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  account: { encryptOAuthTokens: true, accountLinking: { enabled: false } },
  advanced: {
    // This header is replaced in hooks.server.ts before the auth handler runs.
    ipAddress: { ipAddressHeaders: ['x-learnskillz-ip'] },
    cookiePrefix: 'learnskillz'
  },
  rateLimit: {
    enabled: production,
    customRules: { '/sign-in/anonymous': { window: 60, max: 30 } }
  },
  plugins: [
    anonymous({
      generateName: () => 'Khách',
      async onLinkAccount({ anonymousUser, newUser, ctx }) {
        // A sign-in on a shared browser must never merge another learner's data.
        if (ctx.path !== '/sign-up/email') return;
        // A single statement moves all progress atomically before guest deletion.
        // Steps and attempts remain attached to their original runs.
        await pool.query(
          `WITH goals AS (
             UPDATE daily_goals SET user_id = $2 WHERE user_id = $1
           ), memberships AS (
             UPDATE enrollments SET user_id = $2 WHERE user_id = $1
           ), runs AS (
             UPDATE practice_runs SET user_id = $2 WHERE user_id = $1
           )
           UPDATE practice_reviews SET user_id = $2 WHERE user_id = $1`,
          [anonymousUser.user.id, newUser.user.id]
        );
      }
    }),
    ...oidc,
    sveltekitCookies(getRequestEvent)
  ]
});
