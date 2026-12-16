#!/usr/bin/env node
/**
 * The title of a page is the family's name, not its file name.
 *
 * The split moved prose into `content/docs`, and 50 of the pages had no `#` heading of their own — their title
 * lived in the Storybook `<Meta>` that the split removed. Docusaurus then fell back to the file name, which is
 * how `avatar.md` became a sidebar entry called "avatar" beside an "AudioPlayer" that had a heading.
 *
 * This writes `title:` from the registry — the one place a family's display name is defined — and adds the
 * heading when it is missing. Idempotent, and `--check` fails when a page disagrees with the registry.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const docsDir = join(root, 'content', 'docs', 'components');
const check = process.argv.includes('--check');

// The registry is built output; reading the source rows would duplicate its parser.
const registryPath = join(root, 'packages', 'redrick-react', 'dist', 'registry.js');
if (!existsSync(registryPath)) {
  console.error('[titles] registry not built. Run: pnpm --filter @patricktabar/redrick-react build');
  process.exit(1);
}
const { registry } = await import(registryPath);
const names = new Map(registry.map((family) => [family.id, family.name]));

const problems = [];
let fixed = 0;

for (const file of readdirSync(docsDir).filter((f) => f.endsWith('.md'))) {
  const path = join(docsDir, file);
  const id = basename(file, '.md');
  const name = names.get(id);
  const source = readFileSync(path, 'utf8');
  if (!name) continue;

  const hasFrontMatter = source.startsWith('---\n');
  const titleInFrontMatter = hasFrontMatter && /^title:\s/m.test(source.slice(0, source.indexOf('\n---', 4)));
  const heading = /^#\s+(.+)$/m.exec(source)?.[1]?.trim();

  if (heading === name && titleInFrontMatter) continue;
  if (check) {
    problems.push(`${id}: heading=${heading ?? '(none)'} frontMatterTitle=${titleInFrontMatter}`);
    continue;
  }

  let body = source;
  if (hasFrontMatter && titleInFrontMatter) {
    body = body.replace(/^title:\s.*$/m, `title: ${name}`);
  } else if (hasFrontMatter) {
    body = body.replace(/^---\n/, `---\ntitle: ${name}\n`);
  } else {
    body = `---\ntitle: ${name}\n---\n\n${body}`;
  }

  if (!heading) {
    // After the front matter, before the prose.
    body = body.replace(/^(---\n[\s\S]*?\n---\n\n?)/, `$1# ${name}\n\n`);
  } else if (heading !== name) {
    body = body.replace(/^#\s+.*$/m, `# ${name}`);
  }

  writeFileSync(path, body);
  fixed += 1;
}

if (check) {
  if (problems.length) {
    console.error(`[titles] ${problems.length} page(s) disagree with the registry:`);
    for (const p of problems.slice(0, 20)) console.error(`  · ${p}`);
    process.exit(1);
  }
  console.log('[titles] every page is titled from the registry');
  process.exit(0);
}

console.log(`[titles] ${fixed} page(s) aligned with the registry`);
