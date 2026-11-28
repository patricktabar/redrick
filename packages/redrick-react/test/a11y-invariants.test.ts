import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Vitest rewrites import.meta.url to an http URL, so resolve from the package root instead.
const componentsDir = join(process.cwd(), 'src', 'components');

const cssFiles = readdirSync(componentsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => ({ family: entry.name, path: join(componentsDir, entry.name, `${entry.name}.css`) }))
  .filter(({ path }) => {
    try {
      readFileSync(path);
      return true;
    } catch {
      return false;
    }
  });

/**
 * Static half of the a11y sweep: motion is removed under `prefers-reduced-motion`, and any family
 * that renders its own interactive element publishes a focus ring. The behavioural half lives in
 * each family's test and in Storybook; this catches the file that simply forgot.
 */
describe('a11y invariants across component CSS', () => {
  it('removes motion when the user asks for it', () => {
    const missing = cssFiles
      .filter(({ path }) => {
        const css = readFileSync(path, 'utf8');
        return (css.includes('transition') || css.includes('animation')) && !css.includes('prefers-reduced-motion');
      })
      .map(({ family }) => family);
    expect(missing).toEqual([]);
  });

  it('gives interactive families a visible focus ring', () => {
    const missing = cssFiles
      .filter(({ family, path }) => {
        const css = readFileSync(path, 'utf8');
        const tsx = readFileSync(join(componentsDir, family, `${family}.tsx`), 'utf8');
        const interactive = /RACButton|<button|Pressable/.test(tsx);
        return interactive && !/focus-visible|focus-within/.test(css);
      })
      .map(({ family }) => family);
    expect(missing).toEqual([]);
  });

  it('draws focus rings from the focus token, never a tone colour', () => {
    const offenders = cssFiles
      .filter(({ path }) => {
        const css = readFileSync(path, 'utf8');
        return [...css.matchAll(/outline:\s*2px solid ([^;]+);/g)].some(
          (match) => !match[1]!.includes('--rdk-color-focus-ring'),
        );
      })
      .map(({ family }) => family);
    expect(offenders).toEqual([]);
  });
});
