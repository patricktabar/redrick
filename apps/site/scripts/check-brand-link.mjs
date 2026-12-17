#!/usr/bin/env node
/**
 * The brand has to be a link.
 *
 * Docusaurus' navbar logo is an `<Link className="navbar__brand">`, and swizzling it is easy to do as a `<span>` —
 * which is exactly what happened here: the mark rendered, looked like a brand, and had stopped being the way back to
 * the home page from every docs page. Nothing failed; the build was green and the site looked finished.
 *
 * A one-second read of the output is the honest guard, because the alternative is a browser test that boots the
 * whole site for one anchor.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const index = join(here, '..', 'build', 'index.html');

let html;
try {
  html = readFileSync(index, 'utf8');
} catch {
  console.error('[brand] build/index.html is missing — run the site build first');
  process.exit(1);
}

const anchor = /<a[^>]*class="[^"]*navbar__brand[^"]*"[^>]*>/.exec(html);

if (!anchor) {
  // Either it is not an anchor at all, or the class moved: both mean the way home is gone.
  console.error('[brand] the navbar brand is not a link — a swizzled logo replaced <Link> with something else');
  process.exit(1);
}

if (!/href="\/redrick\/"/.test(anchor[0])) {
  console.error(`[brand] the navbar brand links somewhere unexpected: ${anchor[0]}`);
  process.exit(1);
}

console.log('[brand] the mark links home');
