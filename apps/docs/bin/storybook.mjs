#!/usr/bin/env node
/**
 * Launches Storybook with its cache outside `node_modules`.
 *
 * Storybook writes a dev-server session file through CACHE_DIR (see `cache()` in its
 * resolve-path-in-sb-cache helper). Defaulting into `apps/docs/node_modules/.cache` is a bad place on
 * Windows: antivirus and OneDrive hold files there, and a failed write surfaces as
 * `UNKNOWN: unknown error, open '...node_modules/.cache/storybook/...'` with no useful cause.
 *
 * Usage: node bin/storybook.mjs dev -p 6006 | node bin/storybook.mjs build
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..', '..', '..');
const cacheDir = join(repoRoot, '.cache');

mkdirSync(cacheDir, { recursive: true });

const require = createRequire(import.meta.url);

/** `storybook` does not export its bin path, so resolve the package directory and read the field. */
function resolveStorybookBin() {
  const candidates = [join(here, '..', 'node_modules', 'storybook', 'package.json')];
  try {
    candidates.unshift(require.resolve('storybook/package.json'));
  } catch {
    // exports map does not expose package.json; the workspace link does.
  }
  for (const candidate of candidates) {
    try {
      const pkg = JSON.parse(readFileSync(candidate, 'utf8'));
      const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.storybook;
      if (bin) return join(dirname(candidate), bin);
    } catch {
      continue;
    }
  }
  throw new Error('cannot locate the storybook CLI — is storybook installed in apps/docs?');
}

const bin = resolveStorybookBin();

const child = spawn(process.execPath, [bin, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, CACHE_DIR: cacheDir },
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});
