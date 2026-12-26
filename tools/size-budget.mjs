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
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BUDGETS = join(ROOT, 'tools', 'size-budget.json');
const SCOPE = '@patricktabar/';
const update = process.argv.includes('--update');

const bucketOf = (file) => {
  const ext = extname(file);
  if (ext === '.js' || ext === '.mjs') return 'js';
  if (ext === '.css') return 'css';
  return 'assets';
};

/**
 * What npm would put in the tarball, asked of npm rather than guessed from `files`.
 *
 * The old walk over `files` measured whatever sat in `dist`, which is not the same thing: `dist` is
 * gitignored, no build wiped it, and a stale file left by an older emitter both inflated the reading and
 * would have shipped (43 theme stylesheets measured where 29 were produced). `npm pack --dry-run --json`
 * answers with the exact list, and the one file excluded here is `package.json` — machine metadata npm
 * always adds, whose weight we already pay for in the modules it describes.
 */
const packedFiles = (dir) => {
  const output = execFileSync('npm', ['pack', '--dry-run', '--json'], { cwd: dir, encoding: 'utf8' });
  const [packed] = Object.values(JSON.parse(output));
  return (packed?.files ?? [])
    .map((entry) => entry.path.replaceAll('\\', '/'))
    .filter((path) => path !== 'package.json');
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

const measure = (files, dir, budget) => {
  const totals = { js: 0, css: 0, assets: 0 };
  for (const file of files) {
    if (excluded(budget, file)) continue;
    const path = join(dir, file);
    if (!existsSync(path)) {
      throw new Error(`${file} would be packed but is not on disk — run a build`);
    }
    totals[bucketOf(file)] += gzipSync(readFileSync(path)).length;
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
const tight = [];

for (const { name, dir } of packages) {
  const budget = declared[name];
  if (!budget) {
    problems.push(`${name}: no budget — add an entry to tools/size-budget.json (run with --update to start from today)`);
    continue;
  }
  const files = packedFiles(dir);
  /*
   * A smaller dist than the pipeline produces reads as a smaller package. That is how a threshold got set
   * to 185k for redrick-tokens: `tools/theme-pairs.mjs` writes the fourteen pair stylesheets after the
   * build, and a dist measured without them is 43k lighter than the one that ships. The sentinels are the
   * files a complete dist has, and their absence is an error rather than a measurement.
   */
  const missing = (budget.require ?? []).filter((path) => !files.includes(path));
  if (missing.length) {
    problems.push(
      `${name}: the tarball has no ${missing.join(', ')} — a dist built without the full pipeline is smaller than the one that ships. Run \`pnpm build && node tools/theme-pairs.mjs\` before measuring`,
    );
    continue;
  }
  const totals = measure(files, dir, budget);
  measured[name] = totals;
  for (const bucket of ['js', 'css', 'assets']) {
    const value = totals[bucket];
    const limit = budget[bucket] ?? 0;
    if (value > limit) {
      problems.push(`${name} ${bucket}: ${kb(value)} over the ${kb(limit)} budget (+${kb(value - limit)})`);
    } else if (limit > 0 && value > limit * 0.95) {
      // Drift is worth seeing before it fails: a bucket this close is one feature away from a red gate.
      tight.push(`${name} ${bucket}: ${kb(limit - value)} of headroom`);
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
  console.error(
    '\nA threshold is a decision, not a measurement: measure on the pipeline that ships' +
      ' (`pnpm build && node tools/theme-pairs.mjs`), then raise the number in tools/size-budget.json and' +
      ' say in its note what bought the bytes.',
  );
  process.exit(1);
}
if (tight.length) {
  console.log(`\n${tight.length} bucket(s) within 5% of the threshold:\n`);
  for (const entry of tight) console.log(`  · ${entry}`);
}
console.log(`\n${rows.length} packages within budget.`);
