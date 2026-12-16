#!/usr/bin/env node
/**
 * Publishes the site to GitHub Pages, from the built folder, without Actions.
 *
 * Actions minutes are not free here and Pages deploys through a workflow would spend them on every publish.
 * A `gh-pages` branch is a plain branch: build locally, force-push a single commit containing the static
 * files, and Pages serves it. No history to grow, nothing to cancel.
 *
 *   pnpm site:deploy            # build, then publish
 *   pnpm site:deploy --dry-run  # build only, say what would be pushed
 */
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dist = join(root, 'apps', 'site', 'build');
const dryRun = process.argv.includes('--dry-run');

const run = (command, options = {}) =>
  execSync(command, { cwd: root, stdio: 'inherit', ...options });

if (!existsSync(join(dist, 'index.html'))) {
  console.error('[deploy] no build. Run: pnpm --filter @patricktabar/redrick-site build');
  process.exit(1);
}

// The octopus is a 2 MB PNG and the Studio build is another few; Pages has no objection, but the branch
// should say what it holds before it is pushed.
const size = execSync(`du -sh "${dist}" | cut -f1`, { cwd: root }).toString().trim();
console.log(`[deploy] ${dist} — ${size}`);

if (dryRun) {
  console.log('[deploy] dry run: nothing pushed');
  process.exit(0);
}

const work = join(root, '.hermes', 'pages');
run(`rm -rf "${work}" && mkdir -p "${work}"`);
run(`cp -R "${dist}/." "${work}/"`);
run('touch .nojekyll', { cwd: work });

// Docusaurus copies `static/` verbatim, so any dotfile that lives there — an ignore file included — arrives in
// the artefact and then applies to the throwaway repository that publishes it. One such file excluded every
// thumbnail from a deploy that reported success.
run('rm -f .gitignore', { cwd: work });

run('git init -q -b gh-pages', { cwd: work });
run('git add -A', { cwd: work });
run(
  'git -c user.name="redrick" -c user.email="redrick@users.noreply.github.com" commit -qm "site: publish"',
  { cwd: work },
);
// The remote, not this checkout: the first version pushed into the local repository and reported success
// while `origin` had no such branch at all — a publish that verified nothing.
const remote = execSync('git remote get-url origin', { cwd: root }).toString().trim();
run(`git push -q --force "${remote}" HEAD:gh-pages`, { cwd: work });
run(`rm -rf "${work}"`);

console.log('[deploy] pushed to gh-pages.');
console.log('[deploy] Pages serves it once the repository setting points at that branch:');
console.log('         Settings → Pages → Source: branch `gh-pages`, folder `/`');
