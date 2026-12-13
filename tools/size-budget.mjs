#!/usr/bin/env node
/**
 * Size budget.
 *
 * Every published package declares what it is allowed to weigh, in gzipped bytes, per bucket: `js`,
 * `css`, `assets` (fonts, JSON). A package with no entry fails too — a new package has to state its
 * budget rather than inherit "whatever it happens to be".
 *
 * Why gzip and why per package: that is what a consumer downloads and what a bundler already has on
 * disk. Per file would break on every refactor; per package catches the change that matters.
 *
 * Usage: node tools/size-budget.mjs [--update]
 */
import { gzipSync } from 'node:zlib';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUDGETS = join(ROOT, 'tools', 'size-budget.json');
const SCOPE = '@patricktabar/';
const update = process.argv.includes('--update');

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

const bucketOf = (file) => {
  const ext = extname(file);
  if (ext === '.js' || ext === '.mjs') return 'js';
  if (ext === '.css') return 'css';
  return 'assets';
};

/**
 * Everything the tarball ships: the `files` list, which is `dist` for most packages, `dist` + `content`
 * for the MCP server and markdown for the agents package. Measuring only `dist` silently undercounts
 * whatever else a package chooses to ship.
 */
const measureTargets = (pkg, dir) => {
  const listed = pkg.files?.length ? pkg.files : ['dist'];
  return listed.flatMap((entry) => {
    const path = join(dir, entry);
    if (!existsSync(path)) return [];
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
};

/**
 * Opt-in modules do not belong in a package's default budget. `dist/devtools` is imported by path, never by
 * the barrel, so an app that does not ask for it never receives it — counting it here would make every other
 * consumer pay for a module they do not load. The exclusion is declared per package in size-budget.json, so it
 * is reviewable rather than hidden in this file.
 */
const excluded = (budget, file) => {
  const patterns = budget?.exclude ?? [];
  return patterns.some((pattern) => {
    const prefix = pattern.replace(/\*+$/, '');
    return file.replaceAll('\\', '/').includes(prefix);
  });
};

const measure = (pkg, dir, budget) => {
  const totals = { js: 0, css: 0, assets: 0 };
  for (const file of measureTargets(pkg, dir)) {
    if (excluded(budget, file)) continue;
    totals[bucketOf(file)] += gzipSync(readFileSync(file)).length;
  }
  return totals;
};

const packages = readdirSync(join(ROOT, 'packages'))
  .map((name) => ({ name, dir: join(ROOT, 'packages', name) }))
  .filter(({ dir }) => existsSync(join(dir, 'package.json')))
  .map(({ name, dir }) => ({ name, dir, pkg: JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) }))
  .filter(({ pkg }) => pkg.private !== true && pkg.name?.startsWith(SCOPE))
;

const kb = (bytes) => `${(bytes / 1024).toFixed(1)}k`;

const declared = existsSync(BUDGETS) ? JSON.parse(readFileSync(BUDGETS, 'utf8')) : {};
const measured = {};
const rows = [];
const problems = [];

for (const { name, dir, pkg } of packages) {
  const totals = measure(pkg, dir, declared[name]);
  measured[name] = totals;
  const budget = declared[name];
  if (!budget) {
    problems.push(`${name}: no budget — add an entry to tools/size-budget.json (run with --update to start from today)`);
    continue;
  }
  for (const bucket of ['js', 'css', 'assets']) {
    const value = totals[bucket];
    const limit = budget[bucket] ?? 0;
    if (value > limit) {
      problems.push(`${name} ${bucket}: ${kb(value)} over the ${kb(limit)} budget (+${kb(value - limit)})`);
    }
  }
  rows.push({
    package: name,
    js: `${kb(totals.js)} / ${kb(budget.js ?? 0)}`,
    css: `${kb(totals.css)} / ${kb(budget.css ?? 0)}`,
    assets: `${kb(totals.assets)} / ${kb(budget.assets ?? 0)}`,
  });
}

console.table(rows);

if (update) {
  // Round up to the next kilobyte so the committed budget is not a value the next lint run fails on.
  const next = Object.fromEntries(
    Object.entries(measured).map(([name, totals]) => [
      name,
      Object.fromEntries(Object.entries(totals).map(([bucket, bytes]) => [bucket, Math.ceil(bytes / 1024) * 1024])),
    ]),
  );
  writeFileSync(BUDGETS, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`wrote ${BUDGETS} — review the numbers, then commit them`);
  process.exit(0);
}

if (problems.length) {
  console.error(`\n${problems.length} size problem(s):\n`);
  for (const problem of problems) console.error(`  · ${problem}`);
  process.exit(1);
}
console.log(`\n${rows.length} packages within budget.`);
