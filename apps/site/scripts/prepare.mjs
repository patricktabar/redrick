import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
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
const here = dirname(fileURLToPath(import.meta.url));
const siteRoot = join(here, '..');
const target = join(siteRoot, 'static', 'studio');
const sources = [
  join(siteRoot, '..', 'theme-studio', 'dist'),
  join(siteRoot, '..', 'theme-studio', 'build'),
];

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

const source = sources.find((candidate) => existsSync(join(candidate, 'index.html')));

if (!source) {
  console.warn('[site] apps/theme-studio has no build — /studio will render an empty frame.');
  console.warn('[site] run: pnpm --filter @patricktabar/redrick-theme-studio build');
} else {
  cpSync(source, target, { recursive: true });
  console.log(`[site] studio copied from ${source}`);
}
