import { defineConfig } from 'vitest/config';
import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-node';

export default defineConfig({
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**'] },
    watch: { ignored: ['**/.local/**'] }
  },
  plugins: [sveltekit({ adapter: adapter() })],
  test: { include: ['src/**/*.test.ts', 'tests/**/*.test.ts'] }
});
