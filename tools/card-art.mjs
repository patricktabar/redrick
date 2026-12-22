/**
 * The site's component-card art.
 *
 * One capture per documented family: the family's Playground story, photographed on the card field the site uses
 * (`?cardTile=1`), as the element itself rather than the whole viewport. The card art is therefore the component the
 * reader can open, drawn in white by a scope of tokens — not a redrawing that would drift the first time a control
 * changed shape.
 *
 *   pnpm docs:build && pnpm site:cards
 *
 * Output goes to `apps/site/static/cards`, which is build output: it is regenerated, never edited.
 */
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const storybook = join(root, 'apps', 'docs', 'storybook-static');
const target = join(root, 'apps', 'site', 'static', 'cards');
const PORT = 4412;

if (!existsSync(join(storybook, 'index.html'))) {
  console.error('[cards] no Storybook build. Run: pnpm docs:build');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
};

const server = createServer(async (req, res) => {
  const path = decodeURIComponent((req.url ?? '/').split('?')[0]);
  const file = join(storybook, path === '/' ? '/index.html' : path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});

await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));

const index = JSON.parse(await readFile(join(storybook, 'index.json'), 'utf8'));

/** Story title's last segment, normalised — `Navigation/Stepper` answers to `stepper`. */
const storiesByName = new Map();
for (const entry of Object.values(index.entries)) {
  if (entry.type !== 'story') continue;
  const name = String(entry.title).split('/').pop().replace(/[\s-]/g, '').toLowerCase();
  const list = storiesByName.get(name) ?? [];
  list.push(entry);
  storiesByName.set(name, list);
}

const ALIASES = { clipboardbutton: 'clipboard', chartparts: 'parts' };

const families = JSON.parse(readFileSync(join(root, 'apps', 'site', 'src', 'data', 'families.json'), 'utf8'));
const byFamily = new Map();
for (const family of families) {
  const key = String(family.name).replace(/[\s-]/g, '').toLowerCase();
  const candidates = storiesByName.get(ALIASES[key] ?? key) ?? [];
  /*
   * A family's `Card` story, when it has one, is the composition made for a card; otherwise the Playground. That is how a
   * chart stops being a page shrunk to illegibility — the card gets the plot, and the page keeps its own story.
   */
  const story =
    candidates.find((c) => String(c.name).toLowerCase() === 'card') ??
    candidates.find((c) => String(c.name).toLowerCase() === 'playground') ??
    candidates[0];
  if (story) byFamily.set(family.id, story.id);
}

/** `node tools/card-art.mjs tabs line-chart` captures only those families — the loop, when iterating on one card. */
const only = new Set(process.argv.slice(2));

await mkdir(target, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });

let captured = 0;
const failures = [];
for (const [id, storyId] of byFamily) {
  if (only.size && !only.has(id)) continue;
  try {
    await page.goto(`http://127.0.0.1:${PORT}/iframe.html?id=${storyId}&viewMode=story&cardTile=1`, {
      waitUntil: 'networkidle',
      timeout: 20_000,
    });
    const tile = page.locator('.site-card-tile');
    await tile.waitFor({ state: 'visible', timeout: 10_000 });
    /*
     * The field is the site's, not the picture's: the capture keeps only the components, so the card can restyle its
     * field — theme, radius, dot pattern — without a re-capture, and nothing is painted twice.
     */
    await page.addStyleTag({
      content:
        'html,body,#storybook-root{background:transparent !important}' +
        '.site-card-tile{background:none !important}' +
        '.site-card-tile::before,.site-card-tile::after{display:none !important}',
    });
    await page.evaluate(() => document.fonts.ready);

    /*
     * Fit, do not crop — and let the card do the fitting. The capture is the component's own bounding box on a
     * transparent background: white ink, no field, nothing clipped. The site lays it out with `object-fit: contain`
     * inside the field, so the card can change size without a re-capture and the arithmetic lives in one place.
     */
    /*
     * Whole, centred, never cropped: measure what the story actually draws, scale it down until it fits the stage, then
     * photograph the stage on a transparent background. The card's field and its `contain` do the rest, so the art can be
     * re-fitted by CSS without a re-capture.
     */
    const fitted = await page.evaluate(() => {
      const scope = document.querySelector('.site-card-scope');
      const frame = document.querySelector('.site-card-scale');
      if (!scope || !frame) return false;

      const rects = [];
      const walker = document.createTreeWalker(frame, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent || !node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) rects.push(r);
      }
      frame
        .querySelectorAll('svg, canvas, img, input, textarea, select, button, [role="slider"], [role="switch"], [role="checkbox"], [role="radio"]')
        .forEach((element) => {
          const rect = element.getBoundingClientRect();
          if (rect.width > 1 && rect.height > 1) rects.push(rect);
        });
      const boxes = rects.length
        ? rects
        : [...frame.children].map((child) => child.getBoundingClientRect()).filter((r) => r.width > 1 && r.height > 1);
      if (!boxes.length) return false;

      const left = Math.min(...boxes.map((r) => r.left));
      const top = Math.min(...boxes.map((r) => r.top));
      const width = Math.max(...boxes.map((r) => r.right)) - left;
      const height = Math.max(...boxes.map((r) => r.bottom)) - top;

      const bounds = scope.getBoundingClientRect();
      const pad = 6;
      const fit = Math.min(1, (bounds.width - pad * 2) / width, (bounds.height - pad * 2) / height);
      frame.style.transformOrigin = 'center center';
      frame.style.transform = `scale(${fit})`;
      return { fit, box: { left, top, width, height } };
    });
    if (!fitted) throw new Error('no measurable content');

    /*
     * Cropped to the component, not to the stage: the picture is the drawing, and the card's `contain` decides how big
     * it lands. A tight crop also keeps a small control from arriving as a speck in a field of transparent pixels.
     */
    await page.waitForTimeout(160);
    const stage = await page.evaluate(() => {
      const rect = document.querySelector('.site-card-scope').getBoundingClientRect();
      return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
    });
    const clip = {
      x: Math.max(stage.left, fitted.box.left),
      y: Math.max(stage.top, fitted.box.top),
      width: Math.min(stage.right, fitted.box.left + fitted.box.width) - Math.max(stage.left, fitted.box.left),
      height: Math.min(stage.bottom, fitted.box.top + fitted.box.height) - Math.max(stage.top, fitted.box.top),
    };
    await page.screenshot({ path: join(target, `${id}.png`), clip, omitBackground: true });
    captured += 1;
  } catch (error) {
    failures.push(`${id}: ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`);
  }
}

/** The site lists what exists, so a family without art falls back instead of pointing at a missing file. */
const written = (await readdirIds()).sort();
await writeFile(
  join(root, 'apps', 'site', 'src', 'data', 'cards.json'),
  `${JSON.stringify(written, null, 2)}\n`,
);

async function readdirIds() {
  const { readdir } = await import('node:fs/promises');
  const files = await readdir(target);
  return files.filter((file) => file.endsWith('.png')).map((file) => file.slice(0, -4));
}

await browser.close();
server.close();

console.log(`[cards] captured ${captured} of ${byFamily.size} families into apps/site/static/cards`);
if (failures.length) {
  console.error(`[cards] ${failures.length} failed:`);
  for (const failure of failures) console.error(`  · ${failure}`);
  process.exit(1);
}
