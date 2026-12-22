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
import { readFile, mkdir, writeFile, readdir, rm } from 'node:fs/promises';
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
  const named = (wanted) => candidates.find((c) => String(c.name).toLowerCase() === wanted);
  const story = named('card') ?? named('specimen') ?? named('mini') ?? named('playground') ?? candidates[0];
  if (story) byFamily.set(family.id, story.id);
}

/** `node tools/card-art.mjs tabs line-chart` captures only those families — the loop, when iterating on one card. */
const only = new Set(process.argv.slice(2));

await clearTarget();

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });

let captured = 0;
const failures = [];
/** Families with no ink to capture — a rule, a shimmer. Not failures, but worth saying out loud. */
const skipped = [];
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
     * Whole, centred, never cropped.
     *
     * Measure what the story draws, scale it to fit the stage, then measure *again*: the first box is in pre-scale
     * coordinates, and clipping with it cut the families whose content is wider than the stage — the table lost a column,
     * the card lost its bottom edge. The second measurement is what is actually on screen.
     */
    const measure = () =>
      page.evaluate(() => {
        const frame = document.querySelector('.site-card-scale');
        if (!frame) return null;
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
          .querySelectorAll(
            'svg, canvas, img, input, textarea, select, button, [role="slider"], [role="switch"], [role="checkbox"], [role="radio"]',
          )
          .forEach((element) => {
            const rect = element.getBoundingClientRect();
            if (rect.width > 1 && rect.height > 1) rects.push(rect);
          });
        const boxes = rects.length
          ? rects
          : [...frame.children].map((child) => child.getBoundingClientRect()).filter((r) => r.width > 1 && r.height > 1);
        if (!boxes.length) return null;
        const left = Math.min(...boxes.map((r) => r.left));
        const top = Math.min(...boxes.map((r) => r.top));
        return {
          left,
          top,
          width: Math.max(...boxes.map((r) => r.right)) - left,
          height: Math.max(...boxes.map((r) => r.bottom)) - top,
        };
      });

    const natural = await measure();
    if (!natural) throw new Error('no measurable content');

    const applyScale = (scale) =>
      page.evaluate((value) => {
        const frame = document.querySelector('.site-card-scale');
        if (!frame) return;
        frame.style.transformOrigin = 'center center';
        frame.style.transform = `scale(${value})`;
      }, scale);

    const stageBox = () =>
      page.evaluate(() => {
        const rect = document.querySelector('.site-card-scope').getBoundingClientRect();
        return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
      });

    /*
     * Fit, then verify — repeatedly. A single pass computed from the natural size is not enough: a table wider than the
     * frame keeps its own layout width after the transform and still runs past the stage, which is how a column went
     * missing. Each pass measures what is actually drawn and shrinks again if any edge is outside.
     */
    const stage = await stageBox();
    const room = 30;
    let scale = Math.min(1, (stage.right - stage.left - room * 2) / natural.width, (stage.bottom - stage.top - room * 2) / natural.height);
    let box = natural;
    for (let pass = 0; pass < 5; pass += 1) {
      await applyScale(scale);
      await page.waitForTimeout(140);
      box = (await measure()) ?? natural;
      const overflows =
        box.left < stage.left ||
        box.top < stage.top ||
        box.left + box.width > stage.right ||
        box.top + box.height > stage.bottom;
      if (!overflows) break;
      const next = Math.min((stage.right - stage.left - room) / box.width, (stage.bottom - stage.top - room) / box.height, 0.96);
      scale = scale * Math.max(0.5, next);
    }
    await page.waitForTimeout(120);

    /*
     * Air, not a butt cut: the crop carries a margin around the ink, so a drawing whose strokes end at the edge of its own
     * picture does not read as cropped. Symmetric, so the component stays optically centred.
     */
    const margin = 24;
    const left = Math.max(stage.left, box.left - margin);
    const top = Math.max(stage.top, box.top - margin);
    const right = Math.min(stage.right, box.left + box.width + margin);
    const bottom = Math.min(stage.bottom, box.top + box.height + margin);
    let clip = { x: left, y: top, width: right - left, height: bottom - top };
    if (!(clip.width > 1 && clip.height > 1)) {
      clip = { x: stage.left + 8, y: stage.top + 8, width: stage.right - stage.left - 16, height: stage.bottom - stage.top - 16 };
    }

    await page.screenshot({ path: join(target, `${id}.png`), clip, omitBackground: true });
    captured += 1;
  } catch (error) {
    const message = error instanceof Error ? error.message.split('\n')[0] : String(error);
    /*
     * A component with nothing to photograph is not a failure: `separator` is a 1px rule and `skeleton` is a shimmer with no
     * box of its own, so there is no ink to find and no frame to crop. Reported, and the run still exits clean.
     */
    if (message === 'no measurable content') skipped.push(id);
    else failures.push(`${id}: ${message}`);
  }
}

/** The site lists what exists, so a family without art falls back instead of pointing at a missing file. */
const written = (await readdirIds()).sort();
await writeFile(
  join(root, 'apps', 'site', 'src', 'data', 'cards.json'),
  `${JSON.stringify(written, null, 2)}\n`,
);

/**
 * The directory is emptied before a full run. Without this, a family that stops being photographable keeps yesterday's PNG and
 * the site reports `123 families have card art` while only 121 were captured — the stale file is indistinguishable from a fresh
 * one, which is the whole argument for not editing generated things.
 */
async function clearTarget() {
  await mkdir(target, { recursive: true });
  const files = await readdir(target);
  await Promise.all(files.filter((file) => file.endsWith('.png')).map((file) => rm(join(target, file))));
}

async function readdirIds() {
  const { readdir } = await import('node:fs/promises');
  const files = await readdir(target);
  return files.filter((file) => file.endsWith('.png')).map((file) => file.slice(0, -4));
}

await browser.close();
server.close();

console.log(`[cards] captured ${captured} of ${byFamily.size} families into apps/site/static/cards`);
if (skipped.length) console.log(`[cards] ${skipped.length} skipped, nothing to photograph: ${skipped.join(', ')}`);
if (failures.length) {
  console.error(`[cards] ${failures.length} failed:`);
  for (const failure of failures) console.error(`  · ${failure}`);
  process.exit(1);
}
