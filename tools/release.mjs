#!/usr/bin/env node
/**
 * The release pipeline.
 *
 * Four commands, in the order you run them:
 *
 *   status    what would be released, and whether the tree is in a state to release it
   repo      set the repository URL once, in the root package.json, for every package
 *   version   consume changesets into versions and CHANGELOGs (needs a clean tree on main)
 *   verify    pack every published package and inspect the tarball — the thing npm would receive
 *   publish   ship the tarballs verify produced, in dependency order (refuses without an explicit flag)
 *
 * verify is the point of the whole file. `release-check.mjs` guards the source tree; this guards the
 * artefact: a README that never made it into `files`, a `workspace:` range that was not rewritten, an
 * export that resolves in the repo and not in the tarball. Those fail at install time on someone
 * else's machine, which is the worst place to find them.
 *
 * Nothing here publishes by accident: `publish` needs `--publish`, `REDRICK_RELEASE=1`, and a tarball
 * directory that verify just wrote.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RELEASE_DIR = join(ROOT, '.release');
const SCOPE = '@patricktabar/';

/** Publish order: a package's siblings must exist before it does. */
const ORDER = [
  'redrick-tokens',
  'redrick-themes',
  'redrick-fonts',
  'redrick-formats',
  'redrick-data-table',
  'redrick-react',
  'redrick-react-charts',
  'redrick-agents',
  'redrick-mcp',
];

const argv = process.argv.slice(2);
const command = argv[0] ?? 'status';
const flags = new Set(argv.slice(1));

const run = (cmd, args, options = {}) =>
  execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...options });
const tryRun = (cmd, args, options = {}) => {
  try {
    return run(cmd, args, options).trim();
  } catch {
    return null;
  }
};

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

const publishedPackages = () =>
  readdirSync(join(ROOT, 'packages'))
    .map((entry) => join(ROOT, 'packages', entry, 'package.json'))
    .filter((path) => existsSync(path))
    .map(readJson)
    .filter((pkg) => pkg.private !== true && pkg.name?.startsWith(SCOPE))
    .sort((a, b) => ORDER.indexOf(a.name.slice(SCOPE.length)) - ORDER.indexOf(b.name.slice(SCOPE.length)));

const changesets = () =>
  existsSync(join(ROOT, '.changeset'))
    ? readdirSync(join(ROOT, '.changeset')).filter((file) => file.endsWith('.md') && file !== 'README.md')
    : [];

const git = (...args) => tryRun('git', args) ?? '';
const dirty = () => git('status', '--porcelain').length > 0;
const branch = () => git('rev-parse', '--abbrev-ref', 'HEAD') || '(unknown)';

/* ---------------------------------------------------------------------------------------------- */

function status() {
  const packages = publishedPackages();
  const versions = new Set(packages.map((pkg) => pkg.version));
  const pending = changesets();
  const rows = packages.map((pkg) => ({
    package: pkg.name,
    version: pkg.version,
    changelog: existsSync(join(ROOT, 'packages', pkg.name.slice(SCOPE.length), 'CHANGELOG.md')) ? 'yes' : 'no',
  }));

  console.table(rows);
  console.log(`lockstep:     ${versions.size === 1 ? `${[...versions][0]} across ${packages.length} packages` : `BROKEN — ${[...versions].join(', ')}`}`);
  console.log(`changesets:   ${pending.length} pending${pending.length ? ` (${pending.join(', ')})` : ''}`);
  console.log(`branch:       ${branch()}${dirty() ? ' — working tree dirty' : ' — clean'}`);
  console.log(`licence:      ${packages.every((pkg) => pkg.license) ? 'declared in every package' : 'MISSING in at least one package'}`);
  console.log(`tarballs:     ${existsSync(RELEASE_DIR) ? 'present in .release/ — run verify to refresh' : 'none — run `pnpm release:verify`'}`);
  return versions.size === 1;
}

function version() {
  const pending = changesets();
  if (dirty()) fail('working tree is dirty: commit or stash before versioning, so the bump is the only change in the diff');
  /*
   * Versioning is the one commit that used to be pushed straight to main. It now goes through a pull request like everything
   * else, so `release/*` is as valid a place to bump as main — the branch is what the PR is opened from, and merging is still
   * the maintainer's act.
   */
  if (branch() !== 'main' && !branch().startsWith('release/')) fail(`on ${branch()}, not main or release/*`);
  if (pending.length === 0) fail('no changesets to consume');

  console.log(`consuming ${pending.length} changesets…`);
  run('pnpm', ['version-packages'], { stdio: 'inherit' });
  const packages = publishedPackages();
  const released = [...new Set(packages.map((pkg) => pkg.version))];
  console.log(`versioned to ${released.join(', ')} — review with \`git diff --stat\`, then run \`pnpm check\``);
}

function verify() {
  rmSync(RELEASE_DIR, { recursive: true, force: true });
  mkdirSync(RELEASE_DIR, { recursive: true });

  const problems = [];
  // Decisions block a real publish but not the dry run: they are questions for a person
  // (licence, public repo), not defects in the packaging.
  const decisions = [];
  const withoutSource = [];
  const rows = [];
  const packages = publishedPackages();
  const versions = new Set(packages.map((pkg) => pkg.version));
  if (versions.size !== 1) problems.push(`versions are not in lockstep: ${[...versions].join(', ')}`);

  // One repository URL at the root closes the source link for every package, so the fix is a single
  // edit rather than nine.
  const rootPkg = readJson(join(ROOT, 'package.json'));
  const rootSource = rootPkg.repository ?? rootPkg.homepage;

  for (const pkg of packages) {
    const dir = join(ROOT, 'packages', pkg.name.slice(SCOPE.length));
    const fail = (message) => problems.push(`${pkg.name}: ${message}`);

    const shipsDist = (pkg.files ?? []).includes('dist');
    if (shipsDist && !existsSync(join(dir, 'dist'))) {
      fail('no dist/ — run `pnpm build` first');
      continue;
    }

    const output = tryRun('pnpm', ['pack', '--pack-destination', RELEASE_DIR], { cwd: dir });
    const tarball = output
      ?.split('\n')
      .map((line) => line.trim())
      .filter((line) => line.endsWith('.tgz'))
      .pop();
    if (!tarball || !existsSync(tarball)) {
      fail('pnpm pack produced no tarball');
      continue;
    }

    const files = tryRun('tar', ['-tzf', tarball], { cwd: ROOT })?.split('\n').filter(Boolean) ?? [];
    const entry = (path) => `package/${path}`;
    const has = (path) => files.some((file) => file === entry(path) || file.startsWith(entry(path.endsWith('/') ? path : `${path}/`)));

    // 1. the files an npm page needs
    for (const required of ['package.json', 'README.md']) {
      if (!has(required)) fail(`tarball has no ${required} — npm shows an empty page without it`);
    }
    if (!files.some((file) => /^package\/LICEN[CS]E/.test(file))) decisions.push(`${pkg.name}: tarball has no LICENSE file`);
    if (shipsDist && !has('dist/')) fail('tarball has no dist/');

    // 1b. the knowledge the server reads at runtime: without it, doc tools answer "not in this checkout"
    const REQUIRED_CONTENT = {
      '@patricktabar/redrick-mcp': ['content/patterns/', 'content/stories/', 'content/analysis/'],
      // the MCP resolves presets from the installed tokens package (sibling path), so the presets
      // must ship; they did not in 0.1.0/0.2.0 and list_presets died with ENOENT on every install
      '@patricktabar/redrick-tokens': ['presets/manifest.json'],
    };
    for (const required of REQUIRED_CONTENT[pkg.name] ?? []) {
      if (!has(required)) fail(`tarball has no ${required} — the docs, patterns and parity analysis are missing from an install`);
    }

    // 1c. every preset the manifest names must be inside the tarball, not just the manifest
    if (pkg.name === '@patricktabar/redrick-tokens') {
      const manifest = readJson(join(dir, 'presets/manifest.json'));
      for (const variant of manifest.variants ?? []) {
        if (!has(`presets/${variant.file}`)) fail(`tarball has no presets/${variant.file} — the manifest names a preset that an install cannot load`);
      }
    }

    // 2. nothing that should not ship
    for (const forbidden of ['src/', 'test/', 'tsconfig.json', 'vitest.config.ts', 'node_modules/']) {
      if (files.some((file) => file === entry(forbidden) || file.startsWith(entry(forbidden)))) {
        fail(`${forbidden} is inside the tarball — check the \`files\` field`);
      }
    }

    // 3. the manifest npm will read
    const packed = JSON.parse(tryRun('tar', ['-xzOf', tarball, 'package/package.json'], { cwd: ROOT }) ?? '{}');
    if (packed.version !== pkg.version) fail(`packed version ${packed.version} differs from ${pkg.version}`);
    if (packed.publishConfig?.access !== 'public') fail('packed publishConfig.access is not "public"');
    if (!packed.license) decisions.push(`${pkg.name}: no "license" field — npm flags it, and an unlicensed package is not installable in most companies`);
    if (!packed.repository && !packed.homepage && !rootSource) withoutSource.push(pkg.name);
    for (const [name, range] of Object.entries(packed.dependencies ?? {})) {
      if (String(range).startsWith('workspace:')) fail(`dependency ${name} still says ${range} in the tarball`);
      if (name.startsWith(SCOPE) && !String(range).includes(pkg.version)) {
        fail(`dependency ${name} is ${range}, expected the lockstep version ${pkg.version}`);
      }
    }

    // 4. every export target resolves inside the tarball
    const exportTargets = [];
    const collect = (target) => {
      if (typeof target === 'string') {
        if (!target.includes('*')) exportTargets.push(target.replace(/^\.\//, ''));
      } else if (target && typeof target === 'object') {
        Object.values(target).forEach(collect);
      }
    };
    Object.values(packed.exports ?? {}).forEach(collect);
    for (const target of new Set(exportTargets)) {
      if (!files.includes(entry(target))) fail(`export target ${target} is not in the tarball`);
    }

    const bytes = statSync(tarball).size;
    rows.push({
      package: pkg.name,
      version: pkg.version,
      files: files.filter((file) => !file.endsWith('/')).length,
      packed: `${(bytes / 1024).toFixed(0)} kB`,
      shasum: createHash('sha512').update(readFileSync(tarball)).digest('hex').slice(0, 16),
    });
  }

  if (withoutSource.length) {
    decisions.push(
      `${withoutSource.length} packages have no "repository" or "homepage": set both once in the root package.json and every tarball inherits them`,
    );
  }

  console.table(rows);
  writeFileSync(
    join(RELEASE_DIR, 'manifest.json'),
    `${JSON.stringify({ generated: new Date().toISOString(), versions: [...versions], packages: rows, decisions: [...new Set(decisions)] }, null, 2)}\n`,
  );

  if (decisions.length) {
    console.error(`\n${new Set(decisions).size} decision(s) block a real publish (the dry run is fine):\n`);
    for (const decision of new Set(decisions)) console.error(`  ? ${decision}`);
  }

  if (problems.length) {
    console.error(`\n${problems.length} problem(s) — nothing is publishable yet:\n`);
    for (const problem of problems) console.error(`  · ${problem}`);
    process.exitCode = 1;
    return false;
  }
  console.log(`\n${rows.length} tarballs verified in .release/ — the same bytes \`publish\` would send.`);
  return true;
}

function publish() {
  if (!flags.has('--publish')) {
    console.log('Nothing was published. This is the dry run:');
    console.log('  · `pnpm release:verify` packs and inspects every tarball');
    console.log('  · `pnpm release:publish --publish` ships them, and refuses without REDRICK_RELEASE=1');
    return;
  }
  if (process.env.REDRICK_RELEASE !== '1') {
    fail('refusing to publish: set REDRICK_RELEASE=1 as well as --publish, so this is never a stray keystroke');
  }
  if (!existsSync(join(RELEASE_DIR, 'manifest.json'))) fail('no verified tarballs: run `pnpm release:verify` first');

  const manifest = readJson(join(RELEASE_DIR, 'manifest.json'));
  if (manifest.decisions?.length) {
    fail(`verify left ${manifest.decisions.length} decision(s) open — resolve them, then verify again`);
  }
  /*
   * Two ways to be allowed to publish: a session (a person on their machine) or a trusted publisher
   * (CI, where GitHub hands npm a short-lived OIDC token). `npm whoami` only answers the first, so
   * requiring it made every OIDC release die before it uploaded anything — which is exactly what
   * 0.9.0's first attempt did.
   */
  const oidc = Boolean(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
  const whoami = tryRun('npm', ['whoami']);
  if (!whoami && !oidc) fail('npm is not logged in and no OIDC token request is available (npm login, with 2FA available)');
  console.log(
    `publishing ${manifest.packages.length} packages as ${whoami ?? 'the trusted publisher (OIDC)'}, version ${manifest.versions.join(', ')}`,
  );

  const tag = flags.has('--tag-next') ? 'next' : 'latest';
  const version = manifest.versions[0];
  let skipped = 0;
  for (const { package: name } of manifest.packages) {
    // A release that shipped eight of nine and then died has to be resumable: npm refuses a version that is
    // already on the registry (E403), so a plain re-run stops on the first package it published yesterday —
    // and the failure that stopped it (a smoke test, an index lag) is exactly the one a re-run would clear.
    if (tryRun('npm', ['view', `${name}@${version}`, 'version'])) {
      console.log(`· ${name}@${version} is already on the registry — skipped`);
      skipped += 1;
      continue;
    }
    const tarball = readdirSync(RELEASE_DIR).find((file) => file.startsWith(name.replace(`${SCOPE}`, 'patricktabar-')) && file.endsWith('.tgz'));
    if (!tarball) fail(`no tarball for ${name}`);
    console.log(`→ ${name}@${version} (dist-tag: ${tag})`);
    run('npm', ['publish', join(RELEASE_DIR, tarball), '--access', 'public', '--tag', tag], { stdio: 'inherit' });
  }
  if (skipped === manifest.packages.length) console.log('every package was already published — this run changed nothing');
  console.log(`\npublished. Tag the release: git tag v${manifest.versions[0]} && git push --follow-tags`);
}

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

/* ---------------------------------------------------------------------------------------------- */

/**
 * `repo <url>` — one command for the day the repository gets an address.
 *
 * The URL lives in the root package.json and every package inherits it through `verify`, so this is the
 * only edit the move needs on the packaging side. It refuses anything that is not http(s) and it prints
 * the git commands instead of running them: pushing is a decision, not a cleanup step.
 */
function repo(url) {
  if (!url) fail('usage: node tools/release.mjs repo https://github.com/<owner>/<name>');
  if (!/^https?:\/\/[^\s]+$/.test(url)) fail(`"${url}" is not an http(s) URL`);

  const path = join(ROOT, 'package.json');
  const pkg = readJson(path);
  pkg.repository = { type: 'git', url: url.replace(/\.git$/, '') };
  pkg.homepage = `${url.replace(/\.git$/, '').replace(/#.*$/, '')}#readme`;
  writeFileSync(path, `${JSON.stringify(pkg, null, 2)}\n`);

  console.log(`repository → ${pkg.repository.url}`);
  console.log('\nnext, if the remote does not exist yet:');
  console.log('  git remote add origin ' + url);
  console.log('  git push -u origin main --follow-tags');
  console.log('\nthen: pnpm release:verify  (the open decision should be gone)');
}

switch (command) {
  case 'status':
    status();
    break;
  case 'version':
    version();
    break;
  case 'verify':
    verify();
    break;
  case 'publish':
    publish();
    break;
  case 'repo':
    repo(argv[1]);
    break;
  default:
    fail(`unknown command "${command}" — expected status | version | verify | publish`);
}
