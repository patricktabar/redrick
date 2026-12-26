#!/usr/bin/env node
/**
 * A build owns its dist. What a previous build left there is not this build's output, and `dist` is
 * gitignored, so nothing else removes it: 43 theme stylesheets sat in `dist` where 29 were produced,
 * inflated the size gate by 43k and would have shipped in any local `pnpm pack`.
 *
 * Called from each published package's `build` script, before the compiler runs.
 */
import { rmSync } from 'node:fs';
import { join } from 'node:path';

for (const target of process.argv.slice(2).length ? process.argv.slice(2) : ['dist']) {
  rmSync(join(process.cwd(), target), { recursive: true, force: true });
}
