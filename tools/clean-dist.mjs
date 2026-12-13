#!/usr/bin/env node
/**
 * Every published `dist/` starts empty.
 *
 * The generators write files and never delete the ones they stop writing, so a family or a theme that is
 * removed leaves its CSS behind: the size budget then measures ghosts, a local `pnpm pack` ships them, and CI —
 * which always starts from a fresh clone — disagrees with the machine you publish from. Tokens carried `carbon`
 * and `vercel` themes for weeks after both families were dropped, which read as a 25k CSS regression that only
 * existed on one laptop.
 *
 * Turbo restores cached `dist/**` outputs after this runs, so a cache hit still gets its files.
 */
import { readdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const packages = join(ROOT, 'packages');

let removed = 0;
for (const entry of readdirSync(packages, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const dist = join(packages, entry.name, 'dist');
  if (!existsSync(dist)) continue;
  rmSync(dist, { recursive: true, force: true });
  removed += 1;
}

console.log(`[clean] removed ${removed} dist director${removed === 1 ? 'y' : 'ies'}`);
