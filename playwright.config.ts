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
    baseURL: 'http://127.0.0.1:6106',
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 900, height: 700 },
  },
  webServer: {
    // A private port, and not 6006: that is the default for every Storybook in the world, and a stray one
    // running from another checkout would be silently reused — the specs would then assert against someone
    // else's build, which is exactly the failure this config now prevents.
    command: 'PORT=6106 node e2e/serve.mjs',
    url: 'http://127.0.0.1:6106/iframe.html',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
