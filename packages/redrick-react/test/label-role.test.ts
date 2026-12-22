import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * One role, one colour — enforced by walking the stylesheets instead of naming the selectors.
 *
 * A label that names a group is one role: above a list, above a rail section, above a menu section, over a page title. Six
 * surfaces had six opinions — two in `fg-label`, four in `fg-muted`, one in the accent — and each of the four explained itself in
 * a comment that never mentioned the other five. A test that lists the six would pass the day a seventh surface invents a
 * seventh colour, so this one enumerates whatever is there.
 *
 * Two selectors sit *next* to the role without being it, and are recorded rather than folded in:
 *
 * - `.rdk-card__eyebrow` is a caption on a card and depends on the surface behind it (on media it takes a literal white).
 * - `.rdk-sidebar__section-label[data-section-label-tone='accent'|'subtle']` are deliberate variants on the one surface that
 *   already has the right default, plus `.rdk-sidebar__group-label`, which is a different, quieter role.
 */
const ROOT = join(process.cwd(), 'src', 'components');
const ROLE = /__(?:section-header|section-label|eyebrow)(?![\w-])/;
const ADJACENT = [/\.rdk-card__eyebrow/, /data-section-label-tone=/, /\.rdk-sidebar__group-label/];

const cssFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return cssFiles(path);
    return path.endsWith('.css') ? [path] : [];
  });

type Declaration = { file: string; selector: string; value: string };

/**
 * Every rule body in a file, with the selector that owns it.
 *
 * Braces are counted rather than matched with a regex, because these stylesheets nest: a rule inside `@layer` inside `@media` is
 * three blocks deep, and a non-greedy regex reads the at-rule's opening as the selector's.
 */
const declarations = (file: string, css: string): Declaration[] => {
  const found: Declaration[] = [];
  const stack: number[] = [];
  for (let index = 0; index < css.length; index += 1) {
    if (css[index] === '{') {
      stack.push(index);
      continue;
    }
    if (css[index] !== '}') continue;
    const open = stack.pop();
    if (open === undefined) continue;
    const body = css.slice(open + 1, index);
    // The selector is the text between the previous block boundary and this brace.
    const before = css.slice(0, open);
    const selector = before.slice(Math.max(before.lastIndexOf('}'), before.lastIndexOf(';'), before.lastIndexOf('{')) + 1).trim();
    if (!selector || selector.startsWith('@') || selector.startsWith('/*')) continue;
    const match = body.match(/(?:^|[;\s])color:\s*([^;]+);/);
    const value = match?.[1]?.trim();
    if (value) found.push({ file, selector, value });
  }
  return found;
};

const labels = cssFiles(ROOT).flatMap((file) => {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  return declarations(file.replace(ROOT, 'components'), css).filter((entry) => ROLE.test(entry.selector));
});

describe('a group label is one role with one colour', () => {
  it('finds the role on every surface that draws it', () => {
    // Guards the walker itself: a parser that finds nothing is a test that always passes.
    expect(labels.length).toBeGreaterThanOrEqual(6);
  });

  it.each(labels.map((label) => [label.selector, label] as const))(
    '%s takes the label colour',
    (selector, label) => {
      if (ADJACENT.some((pattern) => pattern.test(selector))) return;
      expect(label.value, `${label.file} → ${label.selector}`).toBe('var(--rdk-color-fg-label)');
    },
  );

  it('the menu section header is not the accent', () => {
    // The ruling, kept as its own assertion: inside a menu the accent means selected or interactive, and a header is neither.
    const menu = labels.find((label) => label.selector.includes('.rdk-menu__section-header'));
    expect(menu?.value).not.toContain('accent');
  });
});
