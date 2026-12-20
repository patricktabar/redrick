#!/usr/bin/env node
/**
 * A fix without a changeset is a release that publishes nothing.
 *
 * 0.22.0 was dispatched while `main` carried no pending changeset, and the release workflow did the honest thing: every
 * package was already on the registry, so it published nothing, kept the old tag, and exited green. The gap is upstream of
 * the release, in what reaches `main` — so this checks the pull request's own diff and asks for a note.
 *
 * What counts as published source is derived from `.changeset/config.json` (the `fixed` group minus `ignore`), never a list
 * in this file: a hand-written denominator goes stale the day a package is added. A package's tests live beside its source
 * under `test/`, so a test-only change needs no note, and prose outside the packages needs none either.
 *
 * Exemption: the `no-changeset` label **and** a sentence in the pull request body. The label alone is a click that leaves no
 * trace of why; the sentence is what a reader six months from now can act on. Both are printed either way.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const config = JSON.parse(readFileSync(new URL('.changeset/config.json', root), 'utf8'));
const ignored = new Set(config.ignore ?? []);
const published = (config.fixed ?? []).flat().filter((name) => !ignored.has(name));

if (published.length === 0) {
  console.error('[changeset-guard] no published packages found in .changeset/config.json — refusing to guess');
  process.exit(1);
}

/** `@patricktabar/redrick-react` → `packages/redrick-react/src/` */
const sourceDirs = published.map((name) => `packages/${name.replace('@patricktabar/', '')}/src/`);
const base = process.env.MERGE_BASE ?? 'origin/main';

let diff;
try {
  diff = execFileSync('git', ['diff', '--name-status', `${base}...HEAD`], { encoding: 'utf8', cwd: root });
} catch (error) {
  console.error(`[changeset-guard] cannot read a diff against ${base} — fetch the base branch first`);
  console.error(error.stderr?.toString() ?? error.message);
  process.exit(1);
}

const lines = diff.split('\n').filter(Boolean);
const touchedSource = [];
const addedChangesets = [];

for (const line of lines) {
  const [status, ...paths] = line.split('\t');
  const path = paths.at(-1) ?? '';
  if (sourceDirs.some((dir) => path.startsWith(dir))) touchedSource.push(`${status} ${path}`);
  if (status === 'A' && path.startsWith('.changeset/') && path.endsWith('.md') && !path.endsWith('README.md')) {
    addedChangesets.push(path);
  }
}

const labels = (process.env.PR_LABELS ?? '').split(',').map((label) => label.trim());
const body = process.env.PR_BODY ?? '';
const labelled = labels.includes('no-changeset');
const explained = body.trim().length >= 40;

console.log(`[changeset-guard] base ${base}`);
console.log(`[changeset-guard] published source touched (${touchedSource.length}):`);
for (const file of touchedSource) console.log(`  ${file}`);
console.log(`[changeset-guard] changesets added (${addedChangesets.length}):`);
for (const file of addedChangesets) console.log(`  ${file}`);

if (touchedSource.length === 0) {
  console.log('\n[changeset-guard] no published source in this diff — nothing to note');
  process.exit(0);
}

if (addedChangesets.length > 0) {
  console.log('\n[changeset-guard] covered by the changeset(s) above');
  process.exit(0);
}

if (labelled && explained) {
  console.log(`\n[changeset-guard] exempt: the no-changeset label is set and the body explains why (${body.trim().length} chars)`);
  process.exit(0);
}

console.error(
  labelled
    ? '\n[changeset-guard] the no-changeset label is set but the pull request body carries no sentence explaining it — an exemption nobody can read later'
    : '\n[changeset-guard] published source changed without a changeset — add one, or set the no-changeset label and say why in the body',
);
process.exit(1);
