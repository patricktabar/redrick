#!/usr/bin/env node
/**
 * Fails when a page, the README or a site component claims a family, part or test count the registry does not say.
 *
 * The catalogue is the registry (`packages/redrick-react/src/registry.ts`), and the numbers in prose drifted from it
 * twice: the docs home still said 105 families when the registry had 106, and the gallery counted the cards on the
 * page — charts, the data-table and two prose pages with interactive stories — for 124. Storybook's home prints the
 * registry count; everything else has to agree with it.
 *
 * Only catalogue-scale claims are checked (a number of 50 or more): "14 families" is the presets guide talking about
 * preset families, "3 families" is the typography guide talking about serif/sans/mono. A small number is about
 * something smaller than the catalogue.
 *
 * Usage: node tools/docs-counts.mjs        (exit 1 on a mismatch)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url).pathname;

const source = readFileSync(join(root, 'packages/redrick-react/src/registry.ts'), 'utf8');
const scratch = join(root, '.docs-counts.mts');
writeFileSync(scratch, source);
const { registry } = await import(pathToFileURL(scratch).href);
execFileSync('rm', ['-f', scratch]);

const truth = {
  families: registry.length,
  parts: registry.reduce((n, family) => n + family.parts.length, 0),
  tested: registry.filter((family) => family.status === 'tested').length,
};

const files = [];
const walk = (dir, pattern) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, pattern);
    else if (pattern.test(entry)) files.push(path);
  }
};
walk(join(root, 'content/docs'), /\.(md|mdx)$/);
walk(join(root, 'apps/site/src'), /\.(tsx?|css)$/);
walk(join(root, 'apps/docs/stories'), /\.(tsx?|mdx)$/);
files.push(join(root, 'README.md'));

const CLAIMS = [
  { label: 'families', pattern: /(\d+)\s+(?:component\s+)?families\b/g },
  { label: 'parts', pattern: /(\d+)\s+parts\b/g },
  { label: 'tested', pattern: /(\d+)\s+tested\b/g },
];
const FLOOR = 50;

const problems = [];
let checked = 0;
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, index) => {
    for (const { label, pattern } of CLAIMS) {
      for (const match of line.matchAll(pattern)) {
        const claimed = Number(match[1]);
        if (claimed < FLOOR) continue;
        checked += 1;
        if (claimed !== truth[label]) {
          problems.push(`${relative(root, file)}:${index + 1} — says ${claimed} ${label}, the registry says ${truth[label]}`);
        }
      }
    }
  });
}

if (problems.length) {
  console.error(`[docs-counts] ${problems.length} claim(s) disagree with the registry (${truth.families} families, ${truth.parts} parts, ${truth.tested} tested):`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}

console.log(`[docs-counts] ${checked} catalogue counts agree with the registry (${truth.families} families, ${truth.parts} parts, ${truth.tested} tested)`);
