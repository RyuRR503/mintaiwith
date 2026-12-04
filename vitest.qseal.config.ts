import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'jsdom', setupFiles: ['./src/components/qseal/test/setup.ts'], include: ['src/components/qseal/**/*.test.{ts,tsx}'], maxWorkers: 2, testTimeout: 20000 },
  oxc: { jsx: { runtime: 'automatic' } },
});
