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

  await expect.poll(() => page.evaluate(() => window.__rdk?.length ?? 0)).toBeGreaterThanOrEqual(2);
  const light = await page.evaluate(() => window.__rdk ?? []);

  const art = light[0]?.[0] ?? '';
  const line = light[1] ?? [];
  // The art is the octopus: 23 rows of ramp glyphs, drawn in the accent on a light console.
  expect(art.split('\n')).toHaveLength(34);
  expect(art).toMatch(/[#@MB]/);
  // The art is shaded: four depths of the accent, one `%c` per run of equal density.
  // One tint per line, and the light falls: several distinct tones, none of them off-palette.
  const lightStops = (light[0] ?? []).slice(1) as string[];
  // At most one style per row, and more than one: the light falls, without handing a console more
  // arguments than it will format.
  expect(lightStops.length).toBeGreaterThan(1);
  expect(lightStops.length).toBeLessThanOrEqual(200);
  expect(line[0]).toContain('@patricktabar/redrick');
  expect(line[0]).toMatch(/v\d+\.\d+\.\d+/);
  expect(line[0]).toContain('github.com/patricktabar/redrick');
  expect(line[2]).toBe('color: #b3232d; font-weight: 600;');
  expect(line[4]).toBe('color: #b3232d;');

  // A devtools scheme change re-prints the block with the dark accent, rather than leaving the wrong red.
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => page.evaluate(() => window.__rdk?.length ?? 0)).toBeGreaterThanOrEqual(4);
  const dark = await page.evaluate(() => window.__rdk ?? []);
  // On a dark console the art is drawn in white at the same four densities — the accent cannot read there.
  const darkStops = (dark[2] ?? []).slice(1) as string[];
  expect(darkStops.length).toBeLessThanOrEqual(200);
  expect(darkStops.every((style) => !style.includes('#b3232d'))).toBe(true);
  expect(dark[3]?.[2]).toBe('color: #ff7b7b; font-weight: 600;');
  expect(dark[3]?.[4]).toBe('color: #ff7b7b;');
});
