/**
 * `'use client'` for the built modules.
 *
 * Every family is a client component: React Aria owns focus, press and collection state, so a module
 * that renders one cannot run in a Server Component. Without the directive a Next App Router consumer
 * gets "You're importing a component that needs useState" on their first import, in our package rather
 * than theirs — so the banner is written by the build, not remembered per file.
 *
 * `registry` is exempt: it is a list of families, pure data, and a server component may read it.
 * `tabs-nav` is exempt for the same reason in the other direction: it is the server-safe navigation module
 * (no `'use client'`, no hooks, no state), so a Server Component may import and render it directly.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const BANNER = "'use client';\n";
const EXEMPT_NAMES = new Set(['registry.js']);
const SERVER_SAFE_DIRS = ['components/tabs-nav/'];

export function addUseClient(dir, count = { patched: 0, skipped: 0 }, root = dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      addUseClient(path, count, root);
      continue;
    }
    if (!entry.name.endsWith('.js')) continue;
    const relativePath = relative(root, path).split(sep).join('/');
    if (EXEMPT_NAMES.has(entry.name) || SERVER_SAFE_DIRS.some((prefix) => relativePath.startsWith(prefix))) continue;
    const code = readFileSync(path, 'utf8');
    if (code.startsWith("'use client'")) continue;
    writeFileSync(path, BANNER + code);
    count.patched += 1;
  }
  return count;
}
