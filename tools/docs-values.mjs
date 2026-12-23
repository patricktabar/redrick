#!/usr/bin/env node
/**
 * Fails when a token table in the docs states something the CSS does not.
 *
 * Two defects motivated this, both of them silent:
 *
 * 1. `tokens.css` declares every token twice — once in `@layer rdk.tokens` (a palette for a build with no theme) and once in
 *    `@layer rdk.theme.default` (what a reader actually gets). Reading the file flat put both under one table: `color-accent-9`
 *    appeared twice with two different values, and the first copy's swatch painted the second copy's colour, because both
 *    swatches are `var()` and only one declaration wins. A table that contradicts its own swatch.
 * 2. Pages written by hand drifted: `--rdk-color-focus-ring` was documented as pointing at `accent-8` (the placeholder) when
 *    the default theme points it at `accent-9`; the chart series were documented as aliases of `categorical-*` after the theme
 *    had turned them into literals. Nothing failed, because nothing was checking.
 *
 * So this checks, per row, that the value a page prints resolves to the same thing the winning layer declares. Aliases are
 * expanded on both sides, so `var(--rdk-color-neutral-4)` and `#e9e6e6` are not a mismatch — saying `var()` where the CSS
 * declares `var()` is fine either way.
 *
 * Usage: node tools/docs-values.mjs        (exit 1 on a mismatch or a duplicated row)
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const css = readFileSync(join(root, 'packages/redrick-tokens/dist/tokens.css'), 'utf8');

const LAYER_ORDER = ['rdk.tokens', 'rdk.theme.default'];
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');

const layerBlocks = (sheet) => {
  const src = stripComments(sheet);
  const blocks = [];
  const open = /@layer\s+([\w.-]+)\s*\{/g;
  let match;
  while ((match = open.exec(src)) !== null) {
    const start = open.lastIndex;
    let depth = 1;
    let i = start;
    while (i < src.length && depth > 0) {
      if (src[i] === '{') depth += 1;
      else if (src[i] === '}') depth -= 1;
      i += 1;
    }
    blocks.push({ layer: match[1], body: src.slice(start, i - 1) });
    open.lastIndex = i;
  }
  return blocks;
};

const rank = (layer) => (LAYER_ORDER.includes(layer) ? LAYER_ORDER.indexOf(layer) : -1);

const resolved = new Map();
for (const { body } of layerBlocks(css).sort((a, b) => rank(a.layer) - rank(b.layer))) {
  for (const [, name, value] of body.matchAll(/(--rdk-[a-z0-9-]+)\s*:\s*([^;}]+);/g)) {
    resolved.set(name, value.trim());
  }
}

const expand = (value, depth = 0) => {
  let v = value.trim();
  if (depth > 8) return v;
  if (/^--rdk-[a-z0-9-]+$/.test(v)) v = `var(${v})`;
  if (!v.includes('var(')) return v;
  return expand(v.replace(/var\((--rdk-[a-z0-9-]+)\)/g, (whole, name) => (resolved.has(name) ? expand(resolved.get(name), depth + 1) : whole)), depth + 1);
};

const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (full.endsWith('.md') || full.endsWith('.mdx')) files.push(full);
  }
};
walk(join(root, 'content/docs'));
for (const entry of readdirSync(join(root, 'apps/docs/stories/guides'))) {
  if (entry.endsWith('.mdx')) files.push(join(root, 'apps/docs/stories/guides', entry));
}

const rowPattern = /^\|\s*`(--rdk-[a-z0-9-]+)`\s*\|\s*`([^`]+)`/;
const problems = [];
let checked = 0;

for (const file of files) {
  const seen = new Map();
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, index) => {
    const match = rowPattern.exec(line);
    if (!match) return;
    const [, token, claim] = match;
    if (!resolved.has(token)) return;
    checked += 1;

    if (seen.has(token)) {
      problems.push(`${relative(root, file)}:${index + 1} — \`${token}\` is listed twice (first on line ${seen.get(token)}); a table cannot state two values for one token`);
    } else {
      seen.set(token, index + 1);
    }

    const declared = resolved.get(token);
    if (norm(expand(claim)) !== norm(expand(declared))) {
      problems.push(
        `${relative(root, file)}:${index + 1} — \`${token}\` says \`${claim}\` (${expand(claim)}), the CSS declares \`${declared}\` (${expand(declared)})`,
      );
    }
  });
}

if (problems.length) {
  console.error(`[docs-values] ${problems.length} problem(s) across ${files.length} file(s):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

console.log(`[docs-values] ${checked} token rows agree with the theme that wins`);
