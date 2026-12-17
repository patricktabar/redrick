#!/usr/bin/env node
/**
 * Rewrites the links the workshop writes for itself.
 *
 * A guide says `[MessageScroller](/docs/media-messagescroller--docs)` — a Storybook id, which is a route that only
 * exists inside Storybook. The site has the same page at `/docs/components/message-scroller`, because the prose is
 * one file read by both. This resolves the ids against the Storybook index and points them at the site's routes.
 *
 * An id with no documentation page behind it is left alone and reported: a link to a family nobody has written
 * about yet is a real gap, and silently deleting the link would hide it.
 *
 *   node tools/fix-storybook-links.mjs [--check]
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const contentDir = join(root, 'content', 'docs');
const componentsDir = join(contentDir, 'components');
const check = process.argv.includes('--check');

/** The story files are the source of truth for titles; the built index is a snapshot that can be older. */
const storiesDir = join(root, 'apps', 'docs', 'stories');
const storyFiles = [
  ...readdirSync(storiesDir)
    .filter((name) => name.endsWith('.stories.tsx'))
    .map((name) => join(storiesDir, name)),
  ...(existsSync(join(storiesDir, 'guides'))
    ? readdirSync(join(storiesDir, 'guides'))
        .filter((name) => name.endsWith('.stories.tsx'))
        .map((name) => join(storiesDir, 'guides', name))
    : []),
];

/** `Media/MessageScroller` → `message-scroller`; the family page's filename. */
const slug = (title) =>
  String(title ?? '')
    .split('/')
    .pop()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();

/**
 * Storybook id → the family slug its title names.
 *
 * Storybook derives the id from the title: lowercased, spaces and slashes to dashes, so `Media/MessageScroller`
 * becomes `media-messagescroller`. Read it backwards and the id gives the family.
 */
const byId = new Map();
for (const file of storyFiles) {
  const title = /title:\s*'([^']+)'/.exec(readFileSync(file, 'utf8'))?.[1];
  if (!title || !title.includes('/')) continue;
  // Storybook's own slug: lowercased, every run of non-alphanumerics to one dash (`Data & AI/PromptInput` →
  // `data-ai-promptinput`). A dash-per-space version disagrees on exactly the sections with punctuation in them.
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  byId.set(id, slug(title)); // the link writes `<id>--docs`; the regex captures `<id>`
}

const pages = new Set(
  existsSync(componentsDir)
    ? readdirSync(componentsDir)
        .filter((file) => file.endsWith('.md'))
        .map((file) => file.replace(/\.md$/, ''))
    : [],
);

const unresolved = [];
let rewritten = 0;
const files = [
  ...readdirSync(contentDir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => join(contentDir, name)),
  ...readdirSync(componentsDir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => join(componentsDir, name)),
  ...(existsSync(join(contentDir, 'guides'))
    ? readdirSync(join(contentDir, 'guides'))
        .filter((name) => name.endsWith('.md'))
        .map((name) => join(contentDir, 'guides', name))
    : []),
  ...(existsSync(join(contentDir, 'foundations'))
    ? readdirSync(join(contentDir, 'foundations'))
        .filter((name) => name.endsWith('.md'))
        .map((name) => join(contentDir, 'foundations', name))
    : []),
  ...(existsSync(join(contentDir, 'patterns'))
    ? readdirSync(join(contentDir, 'patterns'))
        .filter((name) => name.endsWith('.md'))
        .map((name) => join(contentDir, 'patterns', name))
    : []),
];

for (const file of files) {
  const source = readFileSync(file, 'utf8');
  const next = source.replace(/\[([^\]]+)\]\(\/(?:docs|story)\/([a-z0-9-]+)--[a-z0-9-]+\)/g, (whole, label, id) => {
    // A guide linking to another guide: `guides-composition` is the page `content/docs/guides/composition.md`.
    if (id.startsWith('guides-')) {
      const guide = id.slice('guides-'.length);
      if (existsSync(join(contentDir, 'guides', `${guide}.md`))) {
        rewritten += 1;
        return `[${label}](/docs/guides/${guide})`;
      }
    }
    const family = byId.get(id);
    if (!family) {
      /**
       * A story link with no family: the site cannot host stories at all, and the link's text still says something.
       * Dropping the markup keeps the sentence and loses a promise the site was never able to keep; keeping it is a
       * build error forever.
       */
      if (whole.includes('/story/')) {
        rewritten += 1;
        return label;
      }
      unresolved.push(`${file}: ${id} is not in the Storybook index`);
      return whole;
    }
    if (!pages.has(family)) {
      unresolved.push(`${file}: ${id} → ${family} has no page`);
      return whole;
    }
    rewritten += 1;
    return `[${label}](/docs/components/${family})`;
  });
  if (next !== source && !check) writeFileSync(file, next);
}

console.log(`[links] ${rewritten} workshop links point at the site's routes`);
if (unresolved.length) {
  console.log(`[links] ${unresolved.length} unresolved:`);
  for (const line of unresolved.slice(0, 20)) console.log(`  · ${line}`);
  if (unresolved.length > 20) console.log(`  · …and ${unresolved.length - 20} more`);
}
if (check && rewritten) process.exit(1);
