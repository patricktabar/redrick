#!/usr/bin/env node
/**
 * Captures the wordmark — the octopus set as type — as a static image for the docs.
 *
 * The art is a `<pre>` of coloured characters, rendered from the same string the console banner uses. The docs page
 * wants it as a picture: a Markdown page cannot hold per-character colour, and a screenshot of a decorative mark is
 * what the site already does with `octopus.png`.
 *
 *   node tools/capture-wordmark.mjs
 */
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const storybook = join(root, 'apps', 'docs', 'storybook-static');
const target = join(root, 'apps', 'site', 'static', 'img', 'wordmark.png');
const PORT = 4413;
const STORY = 'tools-console-watermark--wordmark';

if (!existsSync(join(storybook, 'index.html'))) {
  console.error('[wordmark] no Storybook build. Run: pnpm --filter @patricktabar/redrick-docs build-storybook');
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

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
await page.goto(`http://127.0.0.1:${PORT}/iframe.html?id=${STORY}&viewMode=story`, { waitUntil: 'networkidle' });

// 2x, because the art is 9px type: at 1x it is a grey smudge on a retina screen.
// The story renders more than one `pre` — the first is an empty shell — so take the largest, which is the art.
const box = await page.evaluate(() => {
  const pres = [...document.querySelectorAll('pre')]
    .map((pre) => pre.getBoundingClientRect())
    .filter((rect) => rect.width > 10 && rect.height > 10);
  if (!pres.length) return null;
  const rect = pres.sort((a, b) => b.width * b.height - a.width * a.height)[0];
  return { x: Math.floor(rect.left), y: Math.floor(rect.top), width: Math.ceil(rect.width), height: Math.ceil(rect.height) };
});
if (!box) {
  console.error('[wordmark] the story has no <pre> — the id may have moved');
  await browser.close();
  server.close();
  process.exit(1);
}

await mkdir(dirname(target), { recursive: true });
await page.screenshot({ path: target, clip: box, omitBackground: true });
await browser.close();
server.close();
console.log(`[wordmark] ${box.width}x${box.height} → apps/site/static/img/wordmark.png`);
