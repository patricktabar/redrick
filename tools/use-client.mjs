/**
 * `'use client'` for the built modules.
 *
 * Every family is a client component: React Aria owns focus, press and collection state, so a module
 * that renders one cannot run in a Server Component. Without the directive a Next App Router consumer
 * gets "You're importing a component that needs useState" on their first import, in our package rather
 * than theirs — so the banner is written by the build, not remembered per file.
 *
 * `registry` is exempt: it is a list of families, pure data, and a server component may read it.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BANNER = "'use client';\n";
const EXEMPT = new Set(['registry.js']);

export function addUseClient(dir, count = { patched: 0, skipped: 0 }) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      addUseClient(path, count);
      continue;
    }
    if (!entry.name.endsWith('.js') || EXEMPT.has(entry.name)) continue;
    const code = readFileSync(path, 'utf8');
    if (code.startsWith("'use client'")) continue;
    writeFileSync(path, BANNER + code);
    count.patched += 1;
  }
  return count;
}
