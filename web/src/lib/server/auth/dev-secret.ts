import { randomBytes } from 'node:crypto';
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

/** Share a local key across Vite restarts and local CLI tools. */
export function devSecret(): string {
  const path = '.local/auth-secret';
  mkdirSync('.local', { recursive: true, mode: 0o700 });
  chmodSync('.local', 0o700);
  try {
    writeFileSync(path, randomBytes(32).toString('base64url'), { flag: 'wx', mode: 0o600 });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
  }
  chmodSync(path, 0o600);
  const secret = readFileSync(path, 'utf8').trim();
  if (secret.length < 32) throw new Error('Invalid .local/auth-secret');
  return secret;
}
