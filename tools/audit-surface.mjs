#!/usr/bin/env node
/**
 * The audit that means something.
 *
 * `pnpm audit` counts every advisory in the checkout, and most of them live in the docs site and in dev tooling — a 2022
 * cheerio release candidate, the dev server's websocket transport. Those are real, and they are also not something a
 * consumer installs. This walks the audit result, resolves each advisory's dependency paths, and fails only when a
 * vulnerable package is reachable from one of the nine packages that ship. Everything else is printed and counted as an
 * exception, so the number in CI is "the published surface is clean", not "the tree is old".
 *
 * The published surface is derived from `.changeset/config.json` (the `fixed` group), never hand-written: a list in a
 * script is the stale denominator this repository has already been bitten by.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../.changeset/config.json', import.meta.url), 'utf8'));
const published = new Set((config.fixed ?? []).flat());
if (published.size === 0) {
  console.error('[audit-surface] .changeset/config.json has no `fixed` group — refusing to guess what ships');
  process.exit(1);
}

/** pnpm renders a workspace dependency path as `packages__redrick-react>…`, so match on the directory form too. */
const surfaceKeys = new Set();
for (const name of published) {
  surfaceKeys.add(name);
  surfaceKeys.add(`packages__${name.replace('@patricktabar/', '')}`);
}

/**
 * Two questions, two runs. `pnpm audit` answers "how old is this tree" — every workspace project, devDependencies included,
 * which is where style-dictionary's glob and the dev server's uuid live. `pnpm audit --prod` answers "what would a consumer
 * install", and only the second one decides the exit code.
 */
const auditJson = (args) => {
  try {
    return JSON.parse(execFileSync('pnpm', ['audit', ...args, '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  } catch (error) {
    // `pnpm audit` exits 1 when it finds anything, and still prints the JSON we want.
    const stdout = error.stdout?.toString() ?? '';
    if (!stdout.trim()) {
      console.error('[audit-surface] pnpm audit produced no JSON — failing rather than assuming clean');
      console.error(error.stderr?.toString() ?? error.message);
      process.exit(1);
    }
    return JSON.parse(stdout);
  }
};

const report = auditJson([]);
const prodReport = auditJson(['--prod']);

const advisories = Object.values(report.advisories ?? {});
const prodAdvisories = Object.values(prodReport.advisories ?? {});
const rows = [];
const hits = [];

for (const advisory of advisories) {
  const paths = (advisory.findings ?? []).flatMap((finding) => finding.paths ?? []);
  const prodPaths = (prodAdvisories.find((entry) => entry.github_advisory_id === advisory.github_advisory_id)?.findings ?? [])
    .flatMap((finding) => finding.paths ?? []);
  const touched = prodPaths.filter((path) =>
    path
      .split('>')
      .map((segment) => segment.trim())
      .some((segment) => surfaceKeys.has(segment)),
  );
  rows.push({ advisory, paths, touched });
  if (touched.length > 0) hits.push({ advisory, touched });
}

const width = Math.max(...rows.map(({ advisory }) => advisory.module_name.length), 10);
console.log(`[audit-surface] published surface: ${[...published].join(', ')}`);
console.log(
  `[audit-surface] ${advisories.length} advisories in the checkout, ${prodAdvisories.length} reachable by a production install\n`,
);
for (const { advisory, paths, touched } of rows) {
  const where =
    touched.length > 0
      ? `REACHABLE in a published package — ${touched.length} path(s)`
      : `dev or private only (${paths.length} path(s))`;
  console.log(
    `  ${advisory.module_name.padEnd(width)}  ${String(advisory.severity).padEnd(8)} ${where}  ${advisory.title.slice(0, 60)}`,
  );
}

if (hits.length > 0) {
  console.error(`\n[audit-surface] ${hits.length} advisor${hits.length === 1 ? 'y is' : 'ies are'} reachable from a published package:`);
  for (const { advisory, touched } of hits) {
    console.error(`\n  ${advisory.module_name} ${advisory.severity} — patched in ${advisory.patched_versions}`);
    for (const path of touched.slice(0, 5)) console.error(`    ${path}`);
    if (advisory.url) console.error(`    ${advisory.url}`);
  }
  process.exit(1);
}

console.log(`\n[audit-surface] no advisory is reachable from a published package (${advisories.length} dev-only, recorded)`);
