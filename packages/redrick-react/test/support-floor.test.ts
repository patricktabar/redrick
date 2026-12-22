import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The published floor is Chrome/Edge 111, Firefox 113, Safari 16.4 — what the tokens need (`oklch`,
 * `color-mix`) and nothing more.
 *
 * Properties an engine does not know are ignored, so they are allowed anywhere: that is why
 * `scrollbar-gutter`, `field-sizing`, `interpolate-size`, `@starting-style` and view transitions are
 * not below. Selectors are different: `:has()` in Firefox 111 does not degrade, it matches nothing,
 * and the rule it carries disappears — the failure that hid every selected calendar day for a year.
 * This list is the ones whose absence changes what renders.
 *
 * A use inside `@supports` is fine: that is a documented degradation, and the guard skips those
 * blocks. Adding one of these outside `@supports` is a support decision, not a styling detail.
 */
const BEYOND_THE_FLOOR: Array<[RegExp, string]> = [
  [/:has\(/, ':has() — Firefox 121, and a lost selector loses the styles it carried'],
  [/@container\b/, 'container queries — nothing renders the same when the query is ignored'],
  [/light-dark\(/, 'light-dark() — Chrome 123, and an invalid colour falls back to inherited'],
  [/anchor-name:|position-anchor|anchor\(/, 'CSS anchor positioning — Chrome 125'],
  [/\bif\(\s*[a-z-]+\s*:/, 'CSS if() — Chrome 137'],
];

const PACKAGES = ['redrick-react', 'redrick-data-table', 'redrick-react-charts'];

const cssFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : cssFiles(path);
    return path.endsWith('.css') ? [path] : [];
  });

const files = PACKAGES.flatMap((name) => {
  const dir = join(process.cwd(), '..', name, 'src');
  try {
    return statSync(dir).isDirectory() ? cssFiles(dir) : [];
  } catch {
    return [];
  }
});

/** Removes comments, then `@supports` blocks (brace-matched), so prose that names an at-rule is not mistaken for one. */
const withoutSupports = (css: string): string => {
  let out = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (;;) {
    const start = out.indexOf('@supports');
    if (start === -1) return out;
    const open = out.indexOf('{', start);
    if (open === -1) return out;
    let depth = 0;
    for (let i = open; i < out.length; i += 1) {
      if (out[i] === '{') depth += 1;
      else if (out[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          out = out.slice(0, start) + out.slice(i + 1);
          break;
        }
      }
    }
  }
};

describe('CSS stays above the support floor', () => {
  it('finds the component stylesheets', () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it.each(BEYOND_THE_FLOOR)('avoids %s outside @supports', (pattern, reason) => {
    const offenders = files.filter((file) => pattern.test(withoutSupports(readFileSync(file, 'utf8'))));
    expect(offenders.map((file) => `${file.slice(file.indexOf('/packages/') + 10)} — ${reason}`)).toEqual([]);
  });
});
