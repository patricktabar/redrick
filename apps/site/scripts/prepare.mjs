import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Everything the site mounts that it does not own.
 *
 * The Studio is its own build: copying it in keeps one implementation of the theme picker. If the build is
 * missing the site still builds — a site that cannot be built without a sibling artefact is a site that
 * breaks on a fresh clone — but it says so loudly, because a Studio page with an empty frame is worse than
 * a clear warning.
 */
/**
 * The gallery groups families the way Storybook does, which is the grouping the team already knows. Reading it
 * from the story files — where the title is the truth — means the site cannot invent a second taxonomy or drift
 * from the workshop by one rename.
 */
function writeCategories(siteRoot) {
  /** id -> { name, section }, straight from the story titles. */
  const familiesById = {};
  const storiesDir = join(siteRoot, '..', 'docs', 'stories');
  const categories = {};
  for (const file of readdirSync(storiesDir)) {
    if (!file.endsWith('.stories.tsx')) continue;
    const source = readFileSync(join(storiesDir, file), 'utf8');
    /**
     * The meta title is the one whose prefix is a section we have: `Pickers/Schedule`.
     *
     * Two wrong guesses came before this one. The first `title:` in the file is whatever the file happens to
     * declare first — a calendar event, `title: 'Sopralluogo Querceta'`, became a sidebar group. Then "the title
     * with a slash in it" made a group called `Fattura 042` out of an invoice numbered `042/2026`.
     *
     * The sections are a finite, known list, so the test is membership rather than shape: a title is the meta
     * title when its prefix is one of the sections the sidebar renders.
     */
    const SECTIONS = [
      'Actions',
      'Forms',
      'Pickers',
      'Collections',
      'Overlays',
      'Feedback & status',
      'Navigation',
      'Layout',
      'Content',
      'Media',
      'Data & AI',
      'Foundations',
      'Charts',
      'Tools',
    ];
    const titles = [...source.matchAll(/title:\s*'([^']+)'/g)].map((match) => match[1]);
    const title = titles.find((value) => SECTIONS.includes(value.split('/')[0]));
    if (!title) continue;
    /**
     * Foundations and Tools are prose pages that carry an interactive story, not component families: they live
     * under Docs, not under Components. Left in, they added nine cards to the gallery and nine to its count.
     */
    if (['Foundations', 'Tools'].includes(title.split('/')[0])) continue;
    const id = file.replace(/\.stories\.tsx$/, '');
    categories[id] = title.split('/')[0];
    familiesById[id] = { name: title.split('/').slice(1).join('/'), section: title.split('/')[0] };
  }
  const dataDir = join(siteRoot, 'src', 'data');
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(join(dataDir, 'categories.json'), `${JSON.stringify(categories, null, 2)}\n`);
  /**
   * The gallery's list is the workshop's, not the React registry's.
   *
   * `@patricktabar/redrick-react/registry` describes the component package, and the charts live in a different
   * package — so a gallery built from the registry had no chart at all, and the section it was asked to show came
   * back empty. Every family that has a story and a page exists here, whatever package it ships from; the registry
   * is then used for what only it knows (parts and test status) and its absence is not an absence from the site.
   */
  const pageTitle = (id) => {
    const file = join(siteRoot, '..', '..', 'content', 'docs', 'components', `${id}.md`);
    if (!existsSync(file)) return null;
    return /^title:\s*(.+)$/m.exec(readFileSync(file, 'utf8'))?.[1]?.trim() ?? null;
  };
  const docsDir = join(siteRoot, '..', '..', 'content', 'docs', 'components');
  /**
   * A page that exists only in the unreleased docs: a family added since the last `docs:version` snapshot. Its
   * URL is `/docs/next/...` — `/docs/components/<id>` resolves to the latest released version, where the page
   * does not exist yet, and the build fails on the broken link the gallery just wrote.
   */
  const versions = JSON.parse(readFileSync(join(siteRoot, 'versions.json'), 'utf8'));
  const releasedDocsDir = join(siteRoot, 'versioned_docs', `version-${versions[0]}`, 'components');
  const families = Object.entries(familiesById)
    .map(([id, entry]) => ({
      ...entry,
      id,
      name: pageTitle(id) ?? entry.name,
      nextOnly: existsSync(join(docsDir, `${id}.md`)) && !existsSync(join(releasedDocsDir, `${id}.md`)),
    }))
    /**
     * A story is not a family: `Content/Chat` composes four families into one thread and has no page of its own.
     * Every family the gallery shows has a documentation page — the registry's families and the charts' alike.
     */
    .filter((entry) => pageTitle(entry.id) !== null);
  writeFileSync(join(dataDir, 'families.json'), `${JSON.stringify(families, null, 2)}\n`);
  console.log(`[site] ${families.length} documented families, ${Object.keys(categories).length} grouped by section`);

  /**
   * Every family's Storybook ids, read from the workshop's own `index.json` rather than derived from the titles.
   *
   * The ids are the manager's truth — `data--ai-charts--bars` is what the router will accept — and slugifying a title
   * by hand gets the edge cases wrong (`Data & AI` costs one dash, not three). Reading them means the "open in
   * Storybook" link and any embed cannot rot when a family is renamed: the map is regenerated from the same build
   * that is deployed.
   */
  const storybookIndex = join(siteRoot, '..', 'docs', 'storybook-static', 'index.json');
  if (!existsSync(storybookIndex)) {
    console.warn('[site] no Storybook build — the workshop link and chart embeds will be missing. Run: pnpm docs:build');
    writeFileSync(join(dataDir, 'stories.json'), '{}\n');
  } else {
    const entries = Object.values(JSON.parse(readFileSync(storybookIndex, 'utf8')).entries ?? {});
    const stories = {};
    for (const entry of entries) {
      const file = String(entry.importPath ?? '').replace(/^\.\/stories\//, '').replace(/\.stories\.tsx$/, '');
      if (!file) continue;
      const record = (stories[file] ??= { title: entry.title, docs: null, stories: [] });
      if (entry.type === 'docs') record.docs = entry.id;
      else record.stories.push({ name: entry.name, id: entry.id });
    }
    writeFileSync(join(dataDir, 'stories.json'), `${JSON.stringify(stories, null, 2)}\n`);
    console.log(`[site] ${Object.keys(stories).length} families have Storybook ids`);
  }

  // Not every registry family has a page (a few are chart or tooling families documented elsewhere). A card
  // that links to a page nobody wrote is a broken link the build catches — so the cards ask this list.
  const documented = existsSync(docsDir)
    ? readdirSync(docsDir)
        .filter((file) => file.endsWith('.md'))
        .map((file) => file.replace(/\.md$/, ''))
    : [];
  writeFileSync(join(dataDir, 'documented.json'), `${JSON.stringify(documented, null, 2)}\n`);
  console.log(`[site] ${documented.length} families have a documentation page`);

  /**
   * Which families have a capture. The card used to point every family at `/thumbs/<id>.png` and hide the image
   * on error, which leaves an empty plate where a preview should be — indistinguishable from a component that
   * failed to render, and there to see on the ClipboardButton card.
   */
  const thumbsDir = join(siteRoot, 'static', 'thumbs');
  if (!existsSync(thumbsDir) || readdirSync(thumbsDir).length === 0) {
    /**
     * Loud, because the failure is silent otherwise: the site builds, every card renders its monogram, and the
     * page looks deliberate. A deploy without captures is a deploy nobody notices is wrong.
     */
    console.warn('[site] no thumbnails. The gallery will render monograms. Run: pnpm site:thumbs');
  }
  const thumbs = existsSync(thumbsDir)
    ? readdirSync(thumbsDir)
        .filter((file) => file.endsWith('.png'))
        .map((file) => file.replace(/\.png$/, ''))
    : [];
  writeFileSync(join(dataDir, 'thumbs.json'), `${JSON.stringify(thumbs, null, 2)}\n`);
  console.log(`[site] ${thumbs.length} families have a thumbnail`);

  /**
   * The card art: the component itself, drawn in white on the card field and captured by `pnpm site:cards`. Separate from
   * the thumbnails because it is a different picture of the same family — the card prefers it, and a build without it falls
   * back to the monogram rather than pointing at a file nobody generated.
   */
  const cardsDir = join(siteRoot, 'static', 'cards');
  if (!existsSync(cardsDir) || readdirSync(cardsDir).length === 0) {
    console.warn('[site] no card art. The gallery will render monograms. Run: pnpm site:cards');
  }
  const cards = existsSync(cardsDir)
    ? readdirSync(cardsDir)
        .filter((file) => file.endsWith('.png'))
        .map((file) => file.replace(/\.png$/, ''))
    : [];
  writeFileSync(join(dataDir, 'cards.json'), `${JSON.stringify(cards, null, 2)}\n`);
  console.log(`[site] ${cards.length} families have card art`);
}


/**
 * `content/docs` with the canvas markers turned into elements.
 *
 * The prose is written once, in `content/docs`, and three things render it: Storybook (whose DocPage reads the marker
 * out of the raw text), the MCP server (which serves the text), and this site. Only the site needs the marker to be an
 * element, because only the site has to actually mount something where it sits — so the copy happens here, at the last
 * moment, and the original stays the one file anyone edits.
 */
function writeContent(siteRoot) {
  const source = join(siteRoot, '..', '..', 'content', 'docs');
  const target = join(siteRoot, '.content', 'docs');
  rmSync(join(siteRoot, '.content'), { recursive: true, force: true });

  let rewritten = 0;
  const copy = (from, to) => {
    mkdirSync(to, { recursive: true });
    for (const entry of readdirSync(from, { withFileTypes: true })) {
      const fromPath = join(from, entry.name);
      const toPath = join(to, entry.name);
      if (entry.isDirectory()) {
        copy(fromPath, toPath);
        continue;
      }
      if (!entry.name.endsWith('.md') && !entry.name.endsWith('.mdx')) {
        cpSync(fromPath, toPath);
        continue;
      }
      const family = entry.name.replace(/\.mdx?$/, '');
      const text = readFileSync(fromPath, 'utf8');
      const next = text
        .replace(/<!--\s*canvas:\s*(.+?)\s*-->/g, (_match, name) => {
          rewritten += 1;
          return `<Canvas name="${String(name).trim()}" family="${family}" />`;
        })
        /**
         * `<!-- install: core -->` becomes the card: the package-manager segmented control and the commands for
         * the selected one. The snippet ids live in `content/install-snippets.json`; Storybook's DocPage reads the
         * same marker and mounts the same component, and the MCP server serves the prose with the marker intact.
         */
        .replace(/<!--\s*install:\s*([a-z-]+)\s*-->/g, (_match, id) => `<InstallCard snippet="${String(id).trim()}" />`);
      writeFileSync(toPath, next);
    }
  };

  copy(source, target);
  console.log(`[site] content copied to .content/docs, ${rewritten} canvas markers bound`);
}

const here = dirname(fileURLToPath(import.meta.url));
const siteRoot = join(here, '..');

writeCategories(siteRoot);
writeContent(siteRoot);
const target = join(siteRoot, 'static', 'studio-app');
const sources = [
  join(siteRoot, '..', 'theme-studio', 'dist'),
  join(siteRoot, '..', 'theme-studio', 'build'),
];

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

// Built here, with the sub-path, so its asset URLs resolve where the site mounts it.
try {
  execFileSync('pnpm', ['--filter', '@patricktabar/redrick-theme-studio', 'build'], {
    cwd: join(siteRoot, '..', '..'),
    env: { ...process.env, REDRICK_STUDIO_BASE: '/redrick/studio-app/' },
    stdio: 'pipe',
  });
  console.log('[site] studio built for /redrick/studio-app/');
} catch (error) {
  console.warn('[site] the studio did not build; /studio will render an empty frame');
  console.warn(String(error.stderr ?? error.message).split('\n').slice(0, 3).join('\n'));
}

const source = sources.find((candidate) => existsSync(join(candidate, 'index.html')));

if (!source) {
  console.warn('[site] apps/theme-studio has no build — /studio will render an empty frame.');
} else {
  cpSync(source, target, { recursive: true });
  console.log(`[site] studio copied from ${source}`);

  /**
   * A hash of what was copied, so the frame's URL changes when the build does.
   *
   * Without it a deploy leaves every returning reader on the cached application: the site is new, the studio
   * inside it is the version from before the fix, and the difference is invisible until someone clears the cache.
   */
  const indexHtml = readFileSync(join(source, 'index.html'), 'utf8');
  const hash = createHash('sha256').update(indexHtml).digest('hex').slice(0, 10);
  const dataDir = join(siteRoot, 'src', 'data');
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(join(dataDir, 'studio.json'), `${JSON.stringify({ version: hash }, null, 2)}\n`);
  console.log(`[site] studio build ${hash}`);
}

/**
 * The workshop, hosted beside the docs.
 *
 * Storybook is served from `/redrick/storybook/` and every asset it writes is referenced relative (`./sb-common-assets/…`),
 * so a `<base>` at the top of `index.html` and `iframe.html` is enough to make the whole tree resolve under the
 * sub-path — no rebuild with a different `publicPath`, and the artefact stays the one the workshop builds.
 *
 * Missing build is a warning, not a failure: a fresh clone has no Storybook, and a site that cannot be built without
 * a sibling artefact is a site that breaks on a fresh clone. The links then point at nothing, which the "no build"
 * warning above this line has already said.
 */
const storybookSource = join(siteRoot, '..', 'docs', 'storybook-static');
const storybookTarget = join(siteRoot, 'static', 'storybook');

if (!existsSync(join(storybookSource, 'index.html'))) {
  console.warn('[site] apps/docs has no Storybook build — /storybook will 404. Run: pnpm docs:build');
  rmSync(storybookTarget, { recursive: true, force: true });
} else {
  rmSync(storybookTarget, { recursive: true, force: true });
  cpSync(storybookSource, storybookTarget, { recursive: true });
  const base = '<base href="/redrick/storybook/">';
  for (const page of ['index.html', 'iframe.html']) {
    const file = join(storybookTarget, page);
    if (!existsSync(file)) continue;
    const html = readFileSync(file, 'utf8');
    if (html.includes('<base ')) continue;
    writeFileSync(file, html.replace(/<head>/i, `<head>${base}`));
  }
  console.log('[site] storybook copied and mounted at /redrick/storybook/');
}
