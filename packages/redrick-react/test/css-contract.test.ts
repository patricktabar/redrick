import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The component CSS has to match the DOM React Aria actually renders. Two kinds of selector quietly
 * stop matching when the library changes its internals — and a selector that matches nothing is not an
 * error anywhere, it is just a style that silently never applies.
 *
 * This is not hypothetical: every state style in `calendar.css` and `range-calendar.css` targeted
 * `[data-selected] > div`, and React Aria 1.22 puts `data-selected` on the div itself. Selection was
 * invisible in both calendars for as long as the selectors had been wrong.
 */
const ROOT = process.cwd();
const CSS_DIRS = [join(ROOT, 'src/components'), join(ROOT, 'src/styles')];

const cssFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return cssFiles(path);
    return path.endsWith('.css') ? [path] : [];
  });

const files = CSS_DIRS.flatMap(cssFiles);

describe('component CSS matches the DOM it styles', () => {
  it('has files to check', () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it('never reaches into a child of unknown shape to apply state', () => {
    const offenders = files.filter((file) => /> (div|span)\b/.test(readFileSync(file, 'utf8')));
    expect(offenders.map((file) => file.slice(ROOT.length + 1))).toEqual([]);
  });

  it('never selects on a generated React Aria class name', () => {
    const offenders = files.filter((file) => /\.react-aria-/.test(readFileSync(file, 'utf8')));
    expect(offenders.map((file) => file.slice(ROOT.length + 1))).toEqual([]);
  });
});
