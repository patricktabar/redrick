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
    categories[file.replace(/\.stories\.tsx$/, '')] = title.split('/')[0];
  }
  const dataDir = join(siteRoot, 'src', 'data');
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(join(dataDir, 'categories.json'), `${JSON.stringify(categories, null, 2)}\n`);
  console.log(`[site] ${Object.keys(categories).length} families grouped by their Storybook section`);

  // Not every registry family has a page (a few are chart or tooling families documented elsewhere). A card
  // that links to a page nobody wrote is a broken link the build catches — so the cards ask this list.
  const docsDir = join(siteRoot, '..', '..', 'content', 'docs', 'components');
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
}

const here = dirname(fileURLToPath(import.meta.url));
const siteRoot = join(here, '..');

writeCategories(siteRoot);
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
