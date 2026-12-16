import { defineConfig, devices } from '@playwright/test';

/**
 * One browser runner for the things jsdom cannot see: the two tree families whose focus manager
 * rejects jsdom, and real layout. Everything else stays in vitest.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  /**
   * Capped deliberately. These specs drive animated surfaces, and on this machine `fullyParallel` across 22
   * cores launched enough Chromium contexts to crash two of them — `browserContext.newPage: Target crashed`
   * — which reads exactly like a product failure and is not one. Four workers run the 25 tests in about ten
   * seconds; the ceiling is the point, not the throughput.
   */
  workers: process.env.CI ? 2 : 4,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:6173',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 900, height: 700 },
  },
  webServer: {
    // A port nobody else uses, and `reuseExistingServer: false`: 6006 is Storybook's default and 6106 was
    // taken by an unrelated checkout, and in both cases Playwright silently asserted against a stranger's
    // build. If this port is busy, the run must fail loudly instead of testing the wrong app.
    command: 'PORT=6173 node e2e/serve.mjs',
    url: 'http://127.0.0.1:6173/iframe.html',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
