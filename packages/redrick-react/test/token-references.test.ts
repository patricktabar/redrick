import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Three times now a component has referenced a token that does not exist — `--rdk-color-accent-subtle`,
 * `--rdk-color-danger`, `--rdk-color-border` — and three times the symptom was silence: the declaration
 * is dropped and the element keeps a browser default. A wrong token is not a type error; this is the test
 * that makes it one.
 */
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tokensFile = resolve(root, '../redrick-tokens/dist/tokens.css');
const densityFile = resolve(root, '../redrick-tokens/dist/density.css');

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (path.endsWith('.css')) out.push(path);
  }
  return out;
}

const defined = new Set<string>();
for (const file of [tokensFile, densityFile]) {
  const css = readFileSync(file, 'utf8');
  for (const match of css.matchAll(/(--rdk-[a-z0-9-]+)\s*:/g)) defined.add(match[1]);
}

describe('token references in component CSS', () => {
  it('every var(--rdk-*) either exists or is defined in the file itself', () => {
    const unknown: string[] = [];
    for (const file of walk(join(root, 'src/components'))) {
      const css = readFileSync(file, 'utf8');
      const local = new Set([...css.matchAll(/(--rdk-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
      for (const match of css.matchAll(/var\((--rdk-[a-z0-9-]+)/g)) {
        const name = match[1];
        if (!defined.has(name) && !local.has(name)) unknown.push(`${file.split('/components/')[1]}: ${name}`);
      }
    }
    expect([...new Set(unknown)]).toEqual([]);
  });
});
