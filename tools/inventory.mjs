#!/usr/bin/env node
/**
 * Writes an inventory snapshot for one version.
 *
 * `diff_families` has to answer "what flipped since 0.1.0", and the running registry cannot answer it: the
 * old inventory is not in the current source. This reads `registry.ts` **as code** — Node strips the types
 * — at a git tag and writes the snapshot the MCP ships. No regex parsing: a parser that under-counted the
 * rows (57 of 94) would produce a plausible, wrong delta, which is worse than no tool.
 *
 *   node tools/inventory.mjs 0.2.0 --tag v0.2.0
 *   node tools/inventory.mjs 0.3.0                 # the working tree, for the release workflow
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const version = args[0];
const tagIndex = args.indexOf('--tag');
const tag = tagIndex === -1 ? null : args[tagIndex + 1];
if (!version) {
  console.error('usage: node tools/inventory.mjs <version> [--tag vX.Y.Z]');
  process.exit(1);
}

const source = tag
  ? execFileSync('git', ['show', `${tag}:packages/redrick-react/src/registry.ts`], { cwd: ROOT, encoding: 'utf8' })
  : execFileSync('cat', [join(ROOT, 'packages/redrick-react/src/registry.ts')], { encoding: 'utf8' });

const scratch = join(ROOT, '.inventory-snapshot.mts');
writeFileSync(scratch, source);

const { registry } = await import(pathToFileURL(scratch).href);
execFileSync('rm', ['-f', scratch]);

const snapshot = {
  version,
  generatedFrom: tag ?? 'working tree',
  families: registry
    .map((family) => ({
      id: family.id,
      name: family.name,
      tier: family.tier,
      parts: family.parts,
      axes: family.axes,
      status: family.status,
      vars: family.vars ?? [],
    }))
    .sort((a, b) => a.id.localeCompare(b.id)),
};

const out = join(ROOT, 'packages/redrick-mcp/inventory', `${version}.json`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(
  `${version}: ${snapshot.families.length} families, ${snapshot.families.filter((f) => f.status === 'tested').length} tested, ${snapshot.families.filter((f) => f.status === 'built').length} built → ${out}`,
);
