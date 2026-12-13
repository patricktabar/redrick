import { expect, test } from '@playwright/test';

declare global {
  interface Window {
    __rdk?: string[][];
  }
}

/**
 * The console is the only place the watermark exists, so this is the one assertion that cannot live in
 * jsdom: real `matchMedia`, real console formatting, the built module (and the version stamped into it).
 */
test('the watermark prints the wordmark, the built version and the accent for each scheme', async ({ page }) => {
  await page.addInitScript(() => {
    window.__rdk = [];
    // eslint-disable-next-line no-console -- the page console is the thing under test
    const original = console.log;
    // eslint-disable-next-line no-console -- capture the story's output without losing it for the browser
    console.log = (...args: unknown[]) => {
      const first = typeof args[0] === 'string' ? args[0] : '';
      if (first.includes('@patricktabar/redrick') || first.includes('██████╗')) {
        window.__rdk?.push(args.map(String));
      }
      original.apply(console, args);
    };
  });

  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/iframe.html?id=tools-console-watermark--provider&viewMode=story');

  await expect.poll(() => page.evaluate(() => window.__rdk?.length ?? 0)).toBeGreaterThanOrEqual(2);
  const light = await page.evaluate(() => window.__rdk ?? []);

  const art = light[0]?.[0] ?? '';
  const line = light[1] ?? [];
  expect(art).toContain('██████╗');
  // The art carries no colour of its own: it inherits whatever ink the devtools theme uses.
  expect(light[0]?.[1]).not.toMatch(/(^|;)\s*color\s*:/);
  expect(line[0]).toContain('@patricktabar/redrick');
  expect(line[0]).toMatch(/v\d+\.\d+\.\d+/);
  expect(line[0]).toContain('github.com/patricktabar/redrick');
  expect(line[2]).toBe('color: #b3232d; font-weight: 600;');
  expect(line[4]).toBe('color: #b3232d;');

  // A devtools scheme change re-prints the block with the dark accent, rather than leaving the wrong red.
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => page.evaluate(() => window.__rdk?.length ?? 0)).toBeGreaterThanOrEqual(4);
  const dark = await page.evaluate(() => window.__rdk ?? []);
  expect(dark[3]?.[2]).toBe('color: #ff7b7b; font-weight: 600;');
  expect(dark[3]?.[4]).toBe('color: #ff7b7b;');
});
