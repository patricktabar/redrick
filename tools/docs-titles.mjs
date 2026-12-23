#!/usr/bin/env node
/**
 * Fails when a docs page's sidebar label is a slug instead of a name.
 *
 * The sidebar label comes from the front-matter `title`, and a page without one falls back to its first heading or its id.
 * That fallback is fine; what is not fine is a title that *is* the file name — `title: code-block` beside `CodeBlock`,
 * `Avatar` and `CreditCard`, or `data-tables` and `patterns` sitting between "Data display" and "Presets". They were written
 * by scripts that copied the slug in, and nothing ever looked at the column as a whole, so the column read as three
 * conventions at once.
 *
 * Two rules, both about what a reader sees:
 *
 * 1. A page declares a `title`. Relying on the heading fallback means the label changes when the first heading does.
 * 2. The title is not the slug, and starts with a capital. `Z-index` and `Right-to-left` are fine — English compounds keep
 *    their hyphen; `code-block` is not, because it is the file name wearing a title's clothes.
 *
 * Usage: node tools/docs-titles.mjs        (exit 1 on a violation)
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const contentDir = join(root, 'content', 'docs');

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (full.endsWith('.md')) files.push(full);
  }
};
walk(contentDir);

const problems = [];
let checked = 0;

for (const file of files.sort()) {
  const source = readFileSync(file, 'utf8');
  const front = /^---\n([\s\S]*?)\n---\n/.exec(source);
  const title = front ? /^title:\s*(.+)$/m.exec(front[1])?.[1]?.trim() : undefined;
  const slug = file.slice(contentDir.length + 1).replace(/\.md$/, '');
  const stem = slug.split('/').pop();
  checked += 1;

  if (!title) {
    problems.push(`${relative(root, file)} — no front-matter title, so the sidebar label is whatever the first heading happens to say`);
    continue;
  }

  const slugged = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (/[a-z]-[a-z]/.test(title) && slugged === stem) {
    problems.push(`${relative(root, file)} — the title is the file name (\`${title}\`); give it the name a reader sees`);
  }

  if (!/^[A-Z0-9]/.test(title)) {
    problems.push(`${relative(root, file)} — the title starts lowercase (\`${title}\`)`);
  }
}

if (problems.length) {
  console.error(`[docs-titles] ${problems.length} problem(s) across ${checked} page(s):`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

console.log(`[docs-titles] ${checked} sidebar labels are names, not slugs`);
