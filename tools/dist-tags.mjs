#!/usr/bin/env node
/**
 * Cleans stale npm dist-tags after a publish.
 *
 * A tag is stale when it points at a version **older** than the one just published — the `next` tag that
 * still says 0.1.0 three releases later, so `@patricktabar/redrick-react@next` installs a package from a
 * different era. A tag pointing at a *newer* version (a prerelease line, 0.7.0-next.0) is not stale and is
 * left alone: removing it would break the channel its users are on.
 *
 * `latest` is never touched. Removing the tag is reversible with `npm dist-tag add`, and this prints every
 * removal it makes.
 *
 *   node tools/dist-tags.mjs            # remove the stale tags
 *   node tools/dist-tags.mjs --dry-run  # say what it would remove
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const dryRun = process.argv.includes('--dry-run');
const manifest = JSON.parse(readFileSync(new URL('../.release/manifest.json', import.meta.url), 'utf8'));
const version = manifest.versions[0];
const packages = manifest.packages.map((entry) => entry.package);

/** Semver-ish: numeric segments first, then a release outranks its prereleases. Enough for dist-tags. */
export function compare(a, b) {
  const split = (value) => {
    const [core, pre] = value.split('-');
    return { parts: core.split('.').map(Number), pre: pre ?? null };
  };
  const left = split(a);
  const right = split(b);
  for (let i = 0; i < Math.max(left.parts.length, right.parts.length); i += 1) {
    const diff = (left.parts[i] ?? 0) - (right.parts[i] ?? 0);
    if (diff !== 0) return Math.sign(diff);
  }
  if (left.pre === right.pre) return 0;
  if (left.pre === null) return 1;
  if (right.pre === null) return -1;
  return left.pre.localeCompare(right.pre);
}

/**
 * The comparison is the whole logic of this tool, so it is asserted rather than assumed:
 *   node tools/dist-tags.mjs --self-test
 */
if (process.argv.includes('--self-test')) {
  const cases = [
    ['0.1.0', '0.6.0', -1],
    ['0.6.0', '0.6.0', 0],
    ['0.7.0-next.0', '0.6.0', 1],
    ['0.6.0', '0.6.0-next.0', 1],
    ['1.0.0', '0.9.9', 1],
    ['0.10.0', '0.9.0', 1],
  ];
  for (const [a, b, expected] of cases) {
    const actual = compare(a, b);
    if (Math.sign(actual) !== expected) {
      console.error(`[dist-tags] self-test failed: compare(${a}, ${b}) = ${actual}, expected ${expected}`);
      process.exit(1);
    }
  }
  console.log(`[dist-tags] self-test: ${cases.length} comparisons correct`);
  process.exit(0);
}

const run = (args) => execFileSync('npm', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

let removed = 0;
let blocked = 0;
for (const pkg of packages) {
  let tags;
  try {
    // npm sometimes wraps the object in an array when --json is used with a single package.
    const parsed = JSON.parse(run(['view', pkg, 'dist-tags', '--json']));
    tags = Array.isArray(parsed) ? (parsed[0] ?? {}) : parsed;
  } catch (error) {
    console.error(`[dist-tags] ${pkg}: cannot read dist-tags — ${error.message.split('\n')[0]}`);
    process.exitCode = 1;
    continue;
  }

  for (const [tag, tagged] of Object.entries(tags)) {
    if (tag === 'latest') continue;
    if (compare(tagged, version) >= 0) continue; // current or newer: a live channel, not a leftover
    if (dryRun) {
      console.log(`[dist-tags] would remove ${pkg} ${tag} → ${tagged} (published ${version})`);
      removed += 1;
      continue;
    }
    try {
      run(['dist-tag', 'rm', pkg, tag]);
      console.log(`[dist-tags] removed ${pkg} ${tag} → ${tagged} (published ${version})`);
      removed += 1;
    } catch (error) {
      /*
       * A cleanup that runs *after* the publish cannot fail the release: the versions are already on the
       * registry, and a red run there reads as "the release failed" when it did not. A granular token
       * without dist-tag permission answers 403 here — the 0.7.0 run died on exactly that, and the tag it
       * could not remove was `next` → 0.1.0. Say it loudly, leave it to a person.
       */
      const message = String(error.stderr ?? error.message)
        .split('\n')
        .find((line) => line.includes('error'));
      console.error(
        `[dist-tags] cannot remove ${pkg} ${tag} → ${tagged}: ${message?.trim() ?? 'unknown error'} — ` +
          'a token that can publish does not always carry dist-tag permission; run `npm dist-tag rm` with one that does',
      );
      blocked += 1;
    }
  }
}

console.log(
  `[dist-tags] ${removed === 0 ? 'nothing removed' : `${removed} stale tag(s) ${dryRun ? 'to remove' : 'removed'}`}` +
    (blocked ? `, ${blocked} left for a person` : ''),
);
