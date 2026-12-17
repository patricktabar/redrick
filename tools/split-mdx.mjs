#!/usr/bin/env node
/**
 * One source of prose.
 *
 * Every page's documentation is written once, in the `content/docs` folder. Storybook renders it beside the
 * stories, the site renders it as a page, and the MCP server answers from it — three readers, one file.
 *
 * This tool performs that split for the files that still hold prose in `.mdx`:
 *
 *   - the prose moves to `content/docs/<area>/<name>.md`, with every `<Canvas of={Stories.X} />`
 *     replaced by `<!-- story: X -->`;
 *   - the `.mdx` becomes a wrapper: `Meta`, the raw import, and `<DocPage>`, which re-inflates the story
 *     markers into real canvases.
 *
 * Three kinds of page, one rule. A **family** has stories and belongs to its workshop section. A **guide**,
 * a **foundation** and a **pattern** are prose: they have a title and no stories, and their area comes from
 * that title (`Foundations/Color` → `foundations`) rather than from the folder they sit in — the foundations
 * live at the top of `stories/`, beside the families, and the guides one folder down.
 *
 * Run with `--check` to verify the split is complete without writing anything: the guard the CI needs.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const storiesDir = join(root, 'apps', 'docs', 'stories');
const contentDir = join(root, 'content', 'docs');
const check = process.argv.includes('--check');

// Canvas is not the only block a page can carry: Controls, ArgTypes, Source and Stories all bind to a
// story the same way, and any one of them left behind is a page the site cannot render.
const STORY = /<([A-Z][A-Za-z]*)\s+of=\{\w+\.([A-Za-z0-9_]+)\}\s*\/>/g;

/**
 * Pages that are demonstrations rather than documentation: `home.mdx` is a hero band and a product grid written as
 * JSX, with no prose to move. Splitting it produced a Markdown file whose body was a React tree.
 */
const EXCLUDE = new Set(['home']);

const AREAS = ['guides', 'foundations', 'patterns'];

/** Where a page belongs: its title's prefix if that names an area, the folder if not, components otherwise. */
function areaOf(title, file) {
  const prefix = (title ?? '').split('/')[0].toLowerCase();
  if (AREAS.includes(prefix)) return prefix;
  if (file.includes(`/guides/`)) return 'guides';
  return 'components';
}

/** The page's name as a human reads it: `Guides/AI chat` → `AI chat`. */
function titleOf(source, file) {
  const meta = /<Meta\s+title=['"]([^'"]+)['"]/.exec(source)?.[1];
  const parts = (meta ?? '').split('/');
  return {
    area: areaOf(meta, file),
    label: parts.length > 1 ? parts.slice(1).join('/') : basename(file, '.mdx'),
    metaTitle: meta ?? null,
  };
}

function convert(file) {
  const source = readFileSync(file, 'utf8');
  const name = basename(file, '.mdx');

  /**
   * Already split: the file is a wrapper and its prose lives in `content/docs`. Without this check the tool reads
   * `<DocPage source={source} stories={Stories} />` as body text and writes it back over the prose it points at,
   * which turns 108 documentation pages into one identical line each. That happened once; it is why this is first.
   */
  if (/<DocPage\s+source=/.test(source)) return null;
  if (EXCLUDE.has(basename(file, '.mdx'))) return null;

  // The binding is not always called `Stories`: `code-block` imports `CodeBlockStories`, and the wrapper has to
  // keep that name or Storybook loses the canvases the prose points at.
  const storiesImport = source.match(/^import \* as (\w+) from '(.+?)';$/m);
  const { area, label, metaTitle } = titleOf(source, file);

  const body = source
    .replace(/^import .*$/gm, '')
    .replace(/<Meta[^>]*\/>/g, '')
    .replace(STORY, (_, block, story) => `<!-- ${block.toLowerCase()}: ${story} -->`)
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!body) return null;

  return {
    name,
    area,
    label,
    metaTitle,
    body,
    storiesPath: storiesImport?.[2] ?? null,
    storiesName: storiesImport?.[1] ?? 'Stories',
  };
}

/** Two levels: the families and the foundations at the top, the guides in the folder beside them. */
const files = [
  ...readdirSync(storiesDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.mdx'))
    .map((entry) => join(storiesDir, entry.name)),
  ...(existsSync(join(storiesDir, 'guides'))
    ? readdirSync(join(storiesDir, 'guides'))
        .filter((name) => name.endsWith('.mdx'))
        .map((name) => join(storiesDir, 'guides', name))
    : []),
];

const written = [];
const skipped = [];
for (const file of files) {
  const result = convert(file);
  if (!result) {
    skipped.push(basename(file));
    continue;
  }
  written.push({ file, ...result });
}

if (check) {
  const offenders = written.filter((w) => !existsSync(join(contentDir, w.area, `${w.name}.md`)));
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
  // Front matter, because the site's sidebar and its <title> both read it — and a label such as `AI chat`
  // cannot be recovered from a filename.
  writeFileSync(join(dir, `${w.name}.md`), `---\ntitle: ${w.label}\n---\n\n${w.body}\n`);

  // The import is computed, not assumed: a guides page sits one folder deeper than a family page, and an
  // assumed depth is exactly the mistake that made 108 wrappers unresolved in one go.
  const mdFile = join(contentDir, w.area, `${w.name}.md`);
  const mdImport = relative(dirname(w.file), mdFile).split('\\').join('/');
  const docPage = relative(dirname(w.file), join(root, 'apps', 'docs', '.storybook', 'DocPage'))
    .split('\\')
    .join('/');

  const name = w.storiesName;
  const meta = w.storiesPath ? `<Meta of={${name}} />` : `<Meta title='${w.metaTitle ?? w.label}' />`;
  const importStories = w.storiesPath ? `import * as ${name} from '${w.storiesPath}';\n` : '';
  const storiesProp = w.storiesPath ? `stories={${name}}` : 'stories={{}}';

  writeFileSync(
    w.file,
    `import { Meta } from '@storybook/addon-docs/blocks';
${importStories}import source from '${mdImport}';
import { DocPage } from '${docPage}';

${meta}

<DocPage source={source} ${storiesProp} />
`,
  );
}

console.log(`[split] wrote ${written.length} prose files and ${written.length} wrappers`);
console.log(`[split] skipped ${skipped.length} page(s) already split or empty`);
