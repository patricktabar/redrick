#!/usr/bin/env node
/**
 * Prints the environment a pnpm script would see, with timings, so "it is stuck" becomes "it stopped here".
 *
 * Usage: node tools/doctor.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const started = Date.now();

const time = (label, fn) => {
  const t0 = Date.now();
  try {
    const value = fn();
    console.log(`  ${label.padEnd(28)} ${String(value).slice(0, 70)}   ${Date.now() - t0} ms`);
  } catch (error) {
    console.log(`  ${label.padEnd(28)} ✗ ${error.message.split('\n')[0].slice(0, 60)}   ${Date.now() - t0} ms`);
  }
};

const run = (cmd, args) => execFileSync(cmd, args, { cwd: root, encoding: 'utf8' }).trim();

console.log('\nRedrick environment\n');
time('node', () => process.version);
time('pnpm', () => run('pnpm', ['--version']));
time('git branch', () => run('git', ['rev-parse', '--abbrev-ref', 'HEAD']));
time('npm registry', () => run('pnpm', ['config', 'get', 'registry']));
time(
  'packageManager pin',
  () => JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).packageManager ?? '(none)',
);
time('node_modules', () => (existsSync(join(root, 'node_modules')) ? 'present' : 'MISSING — run pnpm install'));
time('lockfile', () => (existsSync(join(root, 'pnpm-lock.yaml')) ? 'present' : 'MISSING'));
time('typescript', () => run('pnpm', ['exec', 'tsc', '--version']));
time('workspace packages', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  return `${Object.keys(pkg.scripts ?? {}).length} scripts`;
});

console.log(`\n  total ${Date.now() - started} ms\n`);
console.log('If a step above is slow but finishes, the mount is slow, not broken.');
console.log('If `pnpm --version` itself hangs, the problem is the package manager bootstrap:');
console.log('  unset packageManager or point COREPACK_NPM_REGISTRY at a registry you can reach.\n');
