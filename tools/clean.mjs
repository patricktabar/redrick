#!/usr/bin/env node
/**
 * Removes every node_modules tree in the workspace, cross-platform and lock-tolerant.
 *
 * Windows needs this more than Linux: a tree installed by a different toolchain (WSL) or held by
 * an antivirus/editor leaves entries the linker cannot replace, and `rm -rf` in Git Bash can walk
 * *through* a junction and empty the target. `fs.rm` with retries handles both.
 *
 * Usage:
 *   node tools/clean.mjs          # list what would be removed
 *   node tools/clean.mjs --yes    # remove it
 */
import { readdirSync, rmSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const apply = process.argv.includes('--yes');
const skip = new Set(['.git', '.turbo']);

const targets = [];

function walk(dir, depth = 0) {
  if (depth > 3) return;
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue;
    if (skip.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.name === 'node_modules') {
      targets.push(full);
      continue;
    }
    walk(full, depth + 1);
  }
}

walk(root);

if (targets.length === 0) {
  console.log('clean: nothing to remove');
  process.exit(0);
}

for (const target of targets) {
  const size = (() => {
    try {
      return statSync(target).isDirectory() ? 'tree' : 'link';
    } catch {
      return 'missing';
    }
  })();
  console.log(`  ${apply ? 'removing' : 'would remove'}  ${relative(root, target) || target}  (${size})`);
}

if (!apply) {
  console.log(`\nclean: ${targets.length} tree(s). Re-run with --yes to remove them, then pnpm install.`);
  process.exit(0);
}

let failed = 0;
for (const target of targets) {
  if (!existsSync(target)) continue;
  try {
    rmSync(target, { recursive: true, force: true, maxRetries: 8, retryDelay: 120 });
  } catch (error) {
    failed += 1;
    console.error(`  ✗ ${relative(root, target)}: ${error.message.split('\n')[0]}`);
  }
}

console.log(
  failed === 0
    ? `\nclean: removed ${targets.length} tree(s). Run pnpm install next.`
    : `\nclean: ${failed} tree(s) could not be removed — close editors/terminals and retry.`,
);
process.exit(failed === 0 ? 0 : 1);
