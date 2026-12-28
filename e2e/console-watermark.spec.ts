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
    const original = console.info;
    // eslint-disable-next-line no-console -- capture the story's output without losing it for the browser
    console.info = (...args: unknown[]) => {
      const first = typeof args[0] === 'string' ? args[0] : '';
      // The art is the long message; the credit line names the package. Matching on length rather than
      // on a glyph keeps this test about the banner, not about the drawing.
      if (first.includes('@patricktabar/redrick') || first.length > 400) {
        window.__rdk?.push(args.map(String));
      }
      original.apply(console, args);
    };
  });

  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/iframe.html?id=tools-console-watermark--provider&viewMode=story');

  await expect.poll(() => page.evaluate(() => window.__rdk?.length ?? 0)).toBeGreaterThanOrEqual(3);
  const light = await page.evaluate(() => window.__rdk ?? []);

  // Found by content, not by index: the banner grew a third line and positional assertions called the
  // catalogue hint "the credit line".
  const artEntry = light.find((entry) => (entry[0] ?? '').split('\n').length > 30);
  const art = artEntry?.[0] ?? '';
  const line = light.find((entry) => (entry[0] ?? '').includes('%c@patricktabar/redrick')) ?? [];
  // The art is the octopus: 34 rows of ramp glyphs.
  expect(art.split('\n')).toHaveLength(34);
  expect(art).toMatch(/[#@MB]/);
  // One style per run of equal density, over a ground of the art's own: a console in light mode renders
  // the same plate, which is why the tints never have to survive a white background.
  const lightStops = (artEntry ?? []).slice(1) as string[];
  expect(lightStops.length).toBeGreaterThan(1);
  expect(lightStops.length).toBeLessThanOrEqual(200);
  expect(lightStops.every((style) => !style.includes('background'))).toBe(true);
  expect(line[0]).toContain('@patricktabar/redrick');
  expect(line[0]).toMatch(/v\d+\.\d+\.\d+/);
  expect(line[0]).toContain('github.com/patricktabar/redrick');
  expect(line[2]).toBe('color: #b3232d; font-weight: 600;');
  expect(line[4]).toBe('color: #b3232d;');

  // The catalogue hint is the third line, and it names both commands.
  const hint = light.find((entry) => (entry[0] ?? '').includes('redrick-agents'))?.[0] ?? '';
  expect(hint).toContain('@patricktabar/redrick-agents');
  expect(hint).toContain('@patricktabar/redrick-mcp');

  // A devtools scheme change re-prints the block with the dark accent, rather than leaving the wrong red.
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => page.evaluate(() => window.__rdk?.length ?? 0)).toBeGreaterThanOrEqual(6);
  const dark = await page.evaluate(() => window.__rdk ?? []);
  // Same art, same plate: only the accent line follows the console's scheme.
  const darkArt = dark.slice(3).find((entry) => (entry[0] ?? '').split('\n').length > 30);
  const darkStops = (darkArt ?? []).slice(1) as string[];
  expect(darkStops.length).toBeLessThanOrEqual(200);
  expect(darkStops.every((style) => !style.includes('#b3232d'))).toBe(true);
  expect(darkStops.every((style) => !style.includes('background'))).toBe(true);
  const darkLine = dark.slice(3).find((entry) => (entry[0] ?? '').includes('%c@patricktabar/redrick')) ?? [];
  expect(darkLine[2]).toBe('color: #ff7b7b; font-weight: 600;');
  expect(darkLine[4]).toBe('color: #ff7b7b;');
});
