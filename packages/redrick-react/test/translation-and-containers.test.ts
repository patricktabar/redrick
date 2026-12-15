import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Two defects that shipped in 0.13.0 and came back from the consumer as bugs. Both were invisible to the tests
 * that existed, and both are statically detectable, which is why they live here now.
 *
 * 1. A container query that targets the container itself. `@container rdk-shell { .rdk-app-shell { … } }` never
 *    matches — a container query applies to descendants — so the declaration is dropped and the layout keeps
 *    looking right for the wrong reason. The engine does not warn.
 *
 * 2. English chrome with no way out. `aria-label='Open navigation'` inside a component with no `labels` prop means
 *    an Italian product shows and announces English. Each of these is a real defect; the list below is the debt,
 *    and it may only shrink.
 */
const ROOT = process.cwd();
const CSS_DIRS = [join(ROOT, 'src/components'), join(ROOT, 'src/styles')];
const SRC = join(ROOT, 'src/components');

const walk = (dir: string, extension: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path, extension);
    return path.endsWith(extension) ? [path] : [];
  });

const cssFiles = CSS_DIRS.flatMap((dir) => walk(dir, '.css'));
const tsxFiles = walk(SRC, '.tsx');

/** The selector that declares each `container-name`, per file. */
function containerOwners(source: string): Map<string, string> {
  const owners = new Map<string, string>();
  const rulePattern = /([^{}]+)\{([^{}]*container-name:\s*([\w-]+)[^{}]*)\}/g;
  for (const match of source.matchAll(rulePattern)) {
    const selector = (match[1] ?? '').trim().split(/\s+/).pop() ?? '';
    const name = match[3] ?? '';
    if (name) owners.set(name, selector);
  }
  return owners;
}

/** The bodies of every `@container <name>` block, by brace matching. */
function containerBlocks(source: string): { name: string; body: string[] }[] {
  const blocks: { name: string; body: string[] }[] = [];
  const openings = [...source.matchAll(/@container\s+([\w-]+)[^{]*\{/g)];
  for (const opening of openings) {
    let depth = 1;
    let index = (opening.index ?? 0) + opening[0].length;
    const start = index;
    while (index < source.length && depth > 0) {
      if (source[index] === '{') depth += 1;
      if (source[index] === '}') depth -= 1;
      index += 1;
    }
    const body = source.slice(start, index - 1);
    // The top-level rules of the block: selector before `{`, ignoring nested at-rules.
    const selectors = [...body.matchAll(/([^{}@;]+)\{/g)].map((rule) => (rule[1] ?? '').trim());
    blocks.push({ name: opening[1] ?? '', body: selectors });
  }
  return blocks;
}

describe('a container query never targets its own container', () => {
  it.each(cssFiles.map((file) => [file.replace(`${ROOT}/`, ''), file] as const))('%s', (_label, file) => {
    const source = readFileSync(file, 'utf8');
    const owners = containerOwners(source);
    const offenders: string[] = [];

    for (const block of containerBlocks(source)) {
      const owner = owners.get(block.name);
      if (!owner) continue;
      for (const selector of block.body) {
        // `.rdk-app-shell` inside `@container rdk-shell` (optionally scoped by an ancestor) is the bug.
        if (selector.split(/\s+/).some((part) => part === owner)) offenders.push(`@container ${block.name} → ${selector}`);
      }
    }

    expect(offenders).toEqual([]);
  });
});

describe('chrome strings come from props, not from literals', () => {
  /** The debt as it stands. Every entry needs a `labels` prop; none may be added. */
  const KNOWN = [
    'carousel/carousel.tsx',
    'prompt-input/prompt-input.tsx',
    'audio-player/audio-player.tsx',
    'banner/banner.tsx',
    'transfer-list/transfer-list.tsx',
    'floating-panel/floating-panel.tsx',
    'search-field/search-field.tsx',
  ];

  it('does not grow', () => {
    const offenders = tsxFiles
      .filter((file) => /aria-label='[^']+'/.test(readFileSync(file, 'utf8')))
      .map((file) => file.replace(`${SRC}/`, ''))
      .sort();

    expect(offenders).toEqual(KNOWN.sort());
  });
});
