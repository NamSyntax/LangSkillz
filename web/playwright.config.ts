import { randomBytes } from 'node:crypto';
import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:4173';
const chromiumPath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;

export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  timeout: 45_000,
  expect: { timeout: 8_000 },
  use: {
    baseURL: origin,
    browserName: 'chromium',
    launchOptions: chromiumPath ? { executablePath: chromiumPath } : {},
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    screenshot: 'only-on-failure'
  },
  webServer: {
    command: 'node scripts/e2e.mjs',
    gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
    url: origin + '/api/health',
    timeout: 60_000,
    reuseExistingServer: false,
    env: {
      HOST: '127.0.0.1',
      PORT: '4173',
      ORIGIN: origin,
      BETTER_AUTH_SECRET: randomBytes(32).toString('base64url')
    }
  }
});
