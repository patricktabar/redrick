#!/usr/bin/env node
/**
 * One source of prose.
 *
 * Every family's documentation is written once, in the `content/docs` folder. Storybook renders it beside the
 * stories, the site renders it as a page, and the MCP server answers from it — three readers, one file.
 *
 * This tool performs that split for the files that still hold prose in `.mdx`:
 *
 *   - the prose moves to `content/docs/<area>/<name>.md`, with every `<Canvas of={Stories.X} />`
 *     replaced by `<!-- story: X -->`;
 *   - the `.mdx` becomes a three-line wrapper: `Meta`, the raw import, and `<DocPage>`, which re-inflates
 *     the story markers into real canvases.
 *
 * Run with `--check` to verify the split is complete without writing anything: the guard the CI needs.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const storiesDir = join(root, 'apps', 'docs', 'stories');
const contentDir = join(root, 'content', 'docs');
const check = process.argv.includes('--check');

const META = /^import .*(addon-docs\/blocks).*$/gm;
// Canvas is not the only block a page can carry: Controls, ArgTypes, Source and Stories all bind to a
// story the same way, and any one of them left behind is a page the site cannot render.
const STORY = /<([A-Z][A-Za-z]*)\s+of=\{Stories\.([A-Za-z0-9_]+)\}\s*\/>/g;

function area(file) {
  // stories/guides/*.mdx → guides; everything else is a component page
  return file.includes(`${'guides'}/`) ? 'guides' : 'components';
}

function convert(file) {
  const source = readFileSync(file, 'utf8');
  const name = basename(file, '.mdx');

  const storiesImport = source.match(/^import \* as Stories from '(.+?)';$/m);
  if (!storiesImport) return null; // not a family page (e.g. a plain prose page)

  const body = source
    .replace(/^import .*$/gm, '')
    .replace(/<Meta[^>]*\/>/g, '')
    .replace(STORY, (_, block, story) => `<!-- ${block.toLowerCase()}: ${story} -->`)
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { name, area: area(file), body, storiesPath: storiesImport[1] };
}

const written = [];
const skipped = [];
for (const entry of readdirSync(storiesDir, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.mdx')) continue;
  const file = join(storiesDir, entry.name);
  const result = convert(file);
  if (!result) {
    skipped.push(entry.name);
    continue;
  }
  written.push({ file, ...result });
}

if (check) {
  const offenders = written.filter((w) => {
    const target = join(contentDir, w.area, `${w.name}.md`);
    return !existsSync(target);
  });
  if (offenders.length) {
    console.error(`[split] ${offenders.length} page(s) still carry prose in .mdx:`);
    for (const o of offenders) console.error(`  · ${relative(root, o.file)}`);
    process.exit(1);
  }
  console.log(`[split] ${written.length} pages, prose lives in content/docs only`);
  process.exit(0);
}

for (const w of written) {
  const dir = join(contentDir, w.area);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${w.name}.md`), w.body + '\n');

  // The import is computed, not assumed: a guides page sits one folder deeper than a component page, and
  // an assumed depth is exactly the mistake that made 108 wrappers unresolved in one go.
  const mdFile = join(contentDir, w.area, `${w.name}.md`);
  const mdImport = relative(dirname(w.file), mdFile).split('\\').join('/');
  const docPage = relative(dirname(w.file), join(root, 'apps', 'docs', '.storybook', 'DocPage'))
    .split('\\')
    .join('/');

  writeFileSync(
    w.file,
    `import { Meta } from '@storybook/addon-docs/blocks';
import * as Stories from '${w.storiesPath}';
import source from '${mdImport}';
import { DocPage } from '${docPage}';

<Meta of={Stories} />

<DocPage source={source} stories={Stories} />
`,
  );
}

console.log(`[split] wrote ${written.length} prose files and ${written.length} wrappers`);
console.log(`[split] skipped ${skipped.length} page(s) with no stories import: ${skipped.join(', ')}`);
