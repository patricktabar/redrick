#!/usr/bin/env node
/**
 * Publish contract check.
 *
 * The coverage gate guards the component surface; this guards the packaging surface, which fails in
 * ways tests never see: a missing `types` condition, a package that forgets `files`, an internal
 * dependency pinned to a concrete version instead of `workspace:^`.
 *
 * Usage: node tools/release-check.mjs
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const scope = '@patricktabar/';

const dirs = ['packages', 'apps'];
const problems = [];
const rows = [];

const isPublished = (pkg) => pkg.name?.startsWith(scope) && pkg.private !== true;

for (const dir of dirs) {
  for (const entry of readdirSync(join(root, dir))) {
    const pkgPath = join(root, dir, entry, 'package.json');
    if (!existsSync(pkgPath)) continue;
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
    if (!isPublished(pkg)) {
      rows.push([pkg.name, 'private', '—']);
      continue;
    }

    const fail = (message) => problems.push(`${pkg.name}: ${message}`);

    /** Every export must resolve to a file that exists: a wrong subpath only fails at install time otherwise. */
    const checkTarget = (subpath, file) => {
      if (typeof file !== 'string' || file.includes('*')) return; // wildcard patterns resolve at runtime
      if (!existsSync(join(root, dir, entry, file.replace(/^\.\//, '')))) {
        fail(`export "${subpath}" points at ${file}, which does not exist — rebuild before publishing`);
      }
    };

    if (pkg.publishConfig?.access !== 'public') fail('publishConfig.access must be "public"');
    if (!Array.isArray(pkg.files) || pkg.files.length === 0) fail('files whitelist is missing');

    for (const [subpath, target] of Object.entries(pkg.exports ?? {})) {
      // Stylesheets, JSON artifacts and font files are data, not modules: they never carry types.
      const isData =
        /\.(css|json|woff2?|txt)$/.test(subpath) || subpath === './styles.css' || subpath.startsWith('./themes/');
      if (typeof target === 'string') {
        if (!isData) fail(`export "${subpath}" is a bare string and needs a types condition`);
        checkTarget(subpath, target);
        continue;
      }
      if (isData) continue;
      if (!target.types) fail(`export "${subpath}" has no types condition`);
      for (const [condition, file] of Object.entries(target)) checkTarget(`${subpath} (${condition})`, file);
    }

    for (const [name, range] of Object.entries(pkg.dependencies ?? {})) {
      if (name.startsWith(scope) && !String(range).startsWith('workspace:')) {
        fail(`dependency ${name} must be workspace:^, found ${range}`);
      }
    }

    const hasBuild = Boolean(pkg.scripts?.build);
    const built = existsSync(join(root, dir, entry, 'dist'));
    if (hasBuild && !built) fail('dist/ is missing — run pnpm build before publishing');

    rows.push([pkg.name, hasBuild ? (built ? 'built' : 'no dist') : 'no build step', String(pkg.version)]);
  }
}

const width = (list, index) => Math.max(...list.map((row) => String(row[index]).length));
const w0 = width(rows, 0);
const w1 = width(rows, 1);

console.log('');
for (const [name, state, version] of rows) {
  console.log(`  ${name.padEnd(w0)}  ${state.padEnd(w1)}  ${version}`);
}
console.log('');

if (problems.length) {
  console.error(`release check: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`  ✗ ${problem}`);
  process.exit(1);
}

console.log(`release check: ok (${rows.filter((row) => row[2] !== '—').length} published package(s))`);
