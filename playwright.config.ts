import { defineConfig, devices } from '@playwright/test';

/**
 * One browser runner for the things jsdom cannot see: the two tree families whose focus manager
 * rejects jsdom, and real layout. Everything else stays in vitest.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:6006',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 900, height: 700 },
  },
  webServer: {
    command: 'node e2e/serve.mjs',
    url: 'http://127.0.0.1:6006/iframe.html',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
