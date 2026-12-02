import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * A component referenced `--rdk-color-fg-disabled` for months. It does not exist, so every declaration
 * using it was dropped and the element kept a browser default — no type error, no build error, no symptom
 * until someone looked at a screenshot. This test makes a wrong token name a failing test.
 *
 * A name is acceptable when it is: defined in the token build, defined in a global style, defined in the
 * component's own CSS, assigned from a component in TypeScript, or used with a fallback (`var(--x, 4px)`).
 */
const here = resolve(dirname(fileURLToPath(import.meta.url)));
const root = resolve(here, '..');
const components = join(root, 'src/components');
const globals = join(root, 'src/styles');
const tokens = resolve(root, '../redrick-tokens/dist');

const DEFINITION = /(--rdk-[a-z0-9_-]+)\s*:/g;
const REFERENCE = /var\(\s*(--rdk-[a-z0-9_-]+)\s*(,|\))/g;

function walk(dir: string, extensions: string[], out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, extensions, out);
    else if (extensions.some((extension) => path.endsWith(extension))) out.push(path);
  }
  return out;
}

const defined = new Set<string>();
const sources = [...walk(tokens, ['.css']), ...walk(globals, ['.css']), ...walk(components, ['.css', '.tsx'])];
for (const file of sources) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(DEFINITION)) defined.add(match[1]);
  // Inline assignments (`style={{ '--rdk-toast-timer': … }}`, `setProperty('--rdk-…')`) are definitions too.
  for (const match of text.matchAll(/'--rdk-[a-z0-9_-]+'/g)) defined.add(match[0].slice(1, -1));
}

describe('token references in component CSS', () => {
  it('every var(--rdk-*) exists, is defined locally, or has a fallback', () => {
    const unknown: string[] = [];
    for (const file of walk(components, ['.css'])) {
      const css = readFileSync(file, 'utf8');
      for (const match of css.matchAll(REFERENCE)) {
        const [, name, tail] = match;
        const hasFallback = tail === ',';
        if (hasFallback || defined.has(name)) continue;
        unknown.push(`${file.slice(components.length + 1)}: ${name}`);
      }
    }
    expect([...new Set(unknown)]).toEqual([]);
  });

  it('reads a fallback as a fallback, and an underscore as part of the name', () => {
    const sample = 'padding: var(--rdk-space-250); color: var(--rdk-nope, red); width: var(--rdk-dialog__width)';
    const found = [...sample.matchAll(REFERENCE)].map((match) => [match[1], match[2] === ',']);
    expect(found).toEqual([
      ['--rdk-space-250', false],
      ['--rdk-nope', true],
      ['--rdk-dialog__width', false],
    ]);
  });
});
