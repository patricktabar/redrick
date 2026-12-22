/**
 * Preflight for a site deploy: everything that must be true before `gh-pages` moves.
 *
 * The deploy used to be a person running three commands in the right order on their own machine and remembering to look
 * afterwards. This is the part that can be asked instead of remembered. Each check answers one question and every one of them
 * has failed for real at least once:
 *
 *   - are all nine packages the version this site will claim?  (a site at 0.26.0 linking 0.25.1 installs)
 *   - does `versions.json` agree?                             (the switcher offered 0.25.1 while the header said 0.26.0)
 *   - is Storybook built, and does it list the families?      (an empty index renders a site with no previews)
 *   - does every documented family have card art that decodes? (a card pointing at a missing PNG is a monogram nobody chose)
 *   - does the built page carry the version?                  (pushed 0.26.0, served 0.25.1: it happened)
 *
 *   node tools/site-preflight.mjs [--version 0.26.0] [--no-registry] [--wait 90]
 *
 * `--no-registry` exists for the local loop: the version is what `package.json` says and the registry has not caught up yet.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = argv.indexOf(`--${name}`);
  return index === -1 ? fallback : argv[index + 1];
};
const has = (name) => argv.includes(`--${name}`);

/**
 * A PNG's dimensions, or null if the file is not a PNG.
 *
 * File size is not a test of anything: `page` is 190x32 and 178 bytes because it is three flat lines, while a broken capture and
 * a minimal one are both small. The IHDR chunk carries the size, so read it.
 */
function pngSize(file) {
  const header = readFileSync(file).subarray(0, 24);
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (header.length < 24 || signature.some((byte, index) => header[index] !== byte)) return null;
  const width = header.readUInt32BE(16);
  const height = header.readUInt32BE(20);
  if (width === 0 || height === 0) return null;
  return { width, height };
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const PACKAGES = [
  'tokens',
  'themes',
  'fonts',
  'formats',
  'data-table',
  'react',
  'react-charts',
  'agents',
  'mcp',
].map((name) => `@patricktabar/redrick-${name}`);

const version =
  flag('version') ?? readJson(join(root, 'packages', 'redrick-react', 'package.json')).version;

const problems = [];
const ok = (message) => console.log(`  ok    ${message}`);
const bad = (message) => {
  problems.push(message);
  console.error(`  FAIL  ${message}`);
};

console.log(`[preflight] ${version}`);

/* Every published package at the version the site is about to claim. */
if (!has('no-registry')) {
  const attempts = Number(flag('wait', '1'));
  for (const name of PACKAGES) {
    const spec = `${name}@${version}`;
    let found = false;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        execFileSync('npm', ['view', spec, 'version'], { stdio: 'pipe' });
        found = true;
        break;
      } catch {
        if (attempt < attempts) await new Promise((resolve) => setTimeout(resolve, 10000));
      }
    }
    if (found) ok(`${spec} on the registry`);
    else bad(`${spec} is not on the registry`);
  }
} else {
  console.log('  skip  registry (--no-registry)');
}

/* The switcher's list and its first entry: the site says which version it documents. */
const versionsPath = join(root, 'apps', 'site', 'versions.json');
if (existsSync(versionsPath)) {
  const versions = readJson(versionsPath);
  if (versions[0] === version) ok(`versions.json leads with ${version}`);
  else bad(`versions.json leads with ${versions[0]}, not ${version}`);
} else {
  bad('apps/site/versions.json is missing');
}

/* Storybook, built. An index with no entries is a site whose every "open the story" link is dead. */
const storybook = join(root, 'apps', 'docs', 'storybook-static');
const storybookIndex = join(storybook, 'index.json');
if (!existsSync(join(storybook, 'index.html'))) {
  bad('apps/docs/storybook-static has no index.html — run `pnpm docs:build`');
} else if (!existsSync(storybookIndex)) {
  bad('apps/docs/storybook-static has no index.json — the Storybook build is incomplete');
} else {
  const entries = Object.keys(readJson(storybookIndex).entries ?? {});
  const families = new Set(entries.map((id) => id.split('--')[0]));
  if (entries.length === 0) bad('Storybook index lists no stories');
  else if (families.size < 100) bad(`Storybook index covers ${families.size} component groups, expected at least 100`);
  else ok(`Storybook: ${entries.length} stories across ${families.size} groups`);
}

/* Card art: one decodable PNG per documented family, with the two families that have nothing to photograph exempt. */
const EXEMPT = new Set(['separator', 'skeleton']);
const documented = readJson(join(root, 'apps', 'site', 'src', 'data', 'families.json'));
const documentedIds = documented.map((family) => (typeof family === 'string' ? family : family.id));
const cardsDir = join(root, 'apps', 'site', 'static', 'cards');
if (!existsSync(cardsDir)) {
  bad('apps/site/static/cards is missing — run `pnpm site:cards`');
} else {
  const missing = [];
  const broken = [];
  for (const id of documentedIds) {
    if (EXEMPT.has(id)) continue;
    const file = join(cardsDir, `${id}.png`);
    if (!existsSync(file)) missing.push(id);
    else if (pngSize(file) === null) broken.push(id);
  }
  if (missing.length) bad(`no card art for ${missing.length}: ${missing.slice(0, 8).join(', ')}`);
  else if (broken.length) bad(`card art that is not a readable PNG for ${broken.length}: ${broken.join(', ')}`);
  else
    ok(
      `card art: ${readdirSync(cardsDir).filter((f) => f.endsWith('.png')).length} images, ${EXEMPT.size} families exempt`,
    );
}

/* The built page, and the version it says out loud. */
const build = join(root, 'apps', 'site', 'build');
const indexHtml = join(build, 'index.html');
if (!existsSync(indexHtml)) {
  bad('apps/site/build has no index.html — run `pnpm site:build`');
} else {
  const html = readFileSync(indexHtml, 'utf8');
  if (html.includes(version)) ok(`the built page carries ${version}`);
  else bad(`the built page does not mention ${version}`);
}

if (problems.length) {
  console.error(`[preflight] ${problems.length} problem(s) — not deploying`);
  process.exit(1);
}
console.log('[preflight] clear to deploy');
