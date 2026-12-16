#!/usr/bin/env node
/**
 * Snapshots the site's documentation for a version that is already on the registry.
 *
 * The order matters more than the command. `docusaurus docs:version` is a one-liner; running it at the wrong
 * moment publishes a `/docs/0.18` page for a release that may still fail — 0.17.0 reached the registry only after
 * a red gate, and a site that had snapshotted it earlier would have promised a version that nearly did not ship.
 *
 * So this runs from `release.yml` *after* the smoke test has confirmed every package is on the registry, never
 * from the versioning step. It keeps three archived versions: past that a documentation site becomes a museum of
 * its own history, and the reader looking for old behaviour is better served by the package's own README.
 *
 *   node tools/docs-version.mjs 0.18.0
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KEEP = 3;

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, '..', 'apps', 'site');
const versionsFile = join(site, 'versions.json');

const version = process.argv[2];
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('[docs] usage: node tools/docs-version.mjs <major.minor.patch>');
  process.exit(1);
}

/** Newest first, by number rather than by string: `0.9.1` sorts after `0.17.0` alphabetically. */
function compare(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i += 1) if (pa[i] !== pb[i]) return pb[i] - pa[i];
  return 0;
}

const existing = existsSync(versionsFile) ? JSON.parse(readFileSync(versionsFile, 'utf8')) : [];

/**
 * `docs:version` refuses to overwrite a snapshot, and a resumed release re-runs every step. Snapshotting twice
 * would either fail the job or, worse, rewrite history that is already published under that version.
 */
if (existing.includes(version)) {
  console.log(`[docs] ${version} is already snapshotted — nothing to do`);
  process.exit(0);
}

console.log(`[docs] snapshotting ${version}`);
execFileSync('pnpm', ['exec', 'docusaurus', 'docs:version', version], { cwd: site, stdio: 'inherit' });

const all = [...existing, version].sort(compare);
const keep = all.slice(0, KEEP);
const drop = all.slice(KEEP);

writeFileSync(versionsFile, `${JSON.stringify(keep, null, 2)}\n`);

for (const old of drop) {
  const targets = [
    join(site, 'versioned_docs', `version-${old}`),
    join(site, 'versioned_sidebars', `version-${old}.json`),
  ];
  for (const path of targets) {
    if (!existsSync(path)) continue;
    rmSync(path, { recursive: true, force: true });
    console.log(`[docs] dropped ${path.replace(site + '/', '')}`);
  }
}

console.log(`[docs] versions published: ${keep.join(', ')}`);
if (drop.length) console.log(`[docs] dropped: ${drop.join(', ')}`);
