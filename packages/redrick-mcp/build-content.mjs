#!/usr/bin/env node
/**
 * Ships the knowledge with the server.
 *
 * The loaders read the docs from the repo when it is next to the package, and that is right in
 * development. In an install there is no repo: `apps/docs/` and `docs/` are not in the tarball, so
 * search_docs, plan_page, get_guide and get_parity all answered "not in this checkout" — the knowledge
 * layer only worked for the people writing it.
 *
 * This copies the corpus into `content/` at build time, and the loaders fall back to it. The repo copy
 * still wins in a checkout, so editing a guide does not need a rebuild.
 */
import { cpSync, mkdirSync, rmSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const content = join(here, 'content');

rmSync(content, { recursive: true, force: true });
mkdirSync(content, { recursive: true });

const copies = [
  // The prose an agent can use: the families and the guides. Not the site's own landing pages — an
  // introduction and an MCP page explain the library to a reader, and shipping them to a server made the
  // corpus 14 KB heavier to answer questions nobody asks it.
  [
    join(root, 'content', 'docs', 'components'),
    join(content, 'docs', 'components'),
    (file) => file.endsWith('.md'),
  ],
  [join(root, 'content', 'docs', 'guides'), join(content, 'docs', 'guides'), (file) => file.endsWith('.md')],
  [join(root, 'content', 'docs', 'patterns'), join(content, 'docs', 'patterns'), (file) => file.endsWith('.md')],
  // No `content/stories`: after the split those files are four-line wrappers whose only job is to import the
  // prose four directories up. Shipping them cost the corpus about a quarter of its weight to answer nothing —
  // the loaders read `content/docs` first, and a checkout still has `apps/docs/stories` next to the packages.

  [join(root, 'apps', 'docs', 'stories', 'guides'), join(content, 'stories', 'guides'), (file) => file.endsWith('.mdx')],
  [join(root, 'docs', 'patterns'), join(content, 'patterns'), (file) => file.endsWith('.md')],
  [join(root, 'docs', 'analysis'), join(content, 'analysis'), (file) => file.endsWith('.md')],
  // consumer mappings: data the semantic-class check reads. A new consumer is a new file here.
  [join(here, 'mappings'), join(content, 'mappings'), (file) => file.endsWith('.json')],
  // inventory snapshots: what each released version shipped, for diff_families
  [join(here, 'inventory'), join(content, 'inventory'), (file) => file.endsWith('.json')],
];

/**
 * Recursive, because the corpus has subfolders: `content/docs/components/*.md` and `guides/*.md`. The first
 * version of this copied the top level only and shipped two files of documentation out of a hundred and
 * ten — a count in the log that looked healthy and a server that answered "not in this checkout".
 */
function copyTree(from, to, filter) {
  let copied = 0;
  cpSync(from, to, {
    recursive: true,
    filter: (src) => {
      const stat = statSync(src);
      if (stat.isDirectory()) return true;
      if (!filter(src)) return false;
      copied += 1;
      return true;
    },
  });
  return copied;
}

let total = 0;
for (const [from, to, filter] of copies) {
  if (!existsSync(from)) {
    console.warn(`[content] missing ${from} — skipping`);
    continue;
  }
  mkdirSync(to, { recursive: true });
  total += copyTree(from, to, filter);
}

console.log(`[content] ${total} files shipped with the server`);
