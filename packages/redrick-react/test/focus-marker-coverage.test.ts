import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * #331. `data-rdk-focus` is a contract, and a contract without a guard decays: the next family that writes a
 * `:focus-visible` rule is exactly the one whose author has never read #327.
 *
 * So the list is derived, never remembered. This test reads every family sheet, keeps the rules whose block sets an
 * `outline` other than `none` on a `:focus-visible` (or RAC's `[data-focus-visible]`) selector, and asserts that every
 * part named in one of them carries the attribute on the same element, in `<family>.tsx` beside the sheet.
 *
 * A part that draws a ring and does not say so is the defect: an app that adopts the documented one-selector exclusion
 * (`:where(:focus-visible):not([data-rdk-focus])`) then outlines it twice. `outline: none` is the other half of the
 * contract — a deliberate suppression, which needs no marker to be excluded from a global rule.
 */

const COMPONENTS = resolve(process.cwd(), 'src/components');

type Rule = { selector: string; body: string };
type Sheet = { name: string; css: string; tsx: string };

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/** Every rule in a sheet, at any nesting depth (`@media` and `@layer` included). */
function rules(css: string, from = 0, to = css.length, out: Rule[] = []): Rule[] {
  let i = from;
  while (i < to) {
    const open = css.indexOf('{', i);
    if (open === -1 || open >= to) break;
    const prefix = css.slice(i, open);
    const selector = prefix.slice(Math.max(prefix.lastIndexOf('}'), prefix.lastIndexOf(';')) + 1).trim();
    let depth = 0;
    let close = open;
    for (; close < to; close += 1) {
      if (css[close] === '{') depth += 1;
      else if (css[close] === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    out.push({ selector, body: css.slice(open + 1, close) });
    if (selector.startsWith('@')) rules(css, open + 1, close, out);
    i = close + 1;
  }
  return out;
}

/** The `outline` values a block declares itself, ignoring the declarations of rules nested inside it. */
function ownOutlines(body: string): string[] {
  const declarations = body.replace(/\{[^{}]*\}/g, '');
  return [...declarations.matchAll(/(?:^|;)\s*outline\s*:\s*([^;]+)/g)].map((match) => match[1]!.trim());
}

/**
 * The opening tag an attribute sits in. Prettier puts a multi-line tag's `>` on its own line, so the region runs from
 * the nearest `<` line back to the `>`/`/>` line ahead; an element written on one line is its own region.
 */
function openingTag(lines: string[], at: number): string {
  const line = lines[at]!.trim();
  if (line.startsWith('<') && (line.endsWith('>') || line.endsWith('/>'))) return lines[at]!;
  let start = at;
  while (start > 0 && !lines[start]!.trimStart().startsWith('<')) start -= 1;
  let end = at;
  while (end < lines.length - 1 && !/^\s*(\/?>|>)\s*$/.test(lines[end]!) && end - at < 12) end += 1;
  return lines.slice(start, end + 1).join('\n');
}

const sheets: Sheet[] = readdirSync(COMPONENTS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap((entry) =>
    readdirSync(resolve(COMPONENTS, entry.name))
      .filter((file) => file.endsWith('.css'))
      .map((file) => ({
        name: `${entry.name}/${file}`,
        css: readFileSync(resolve(COMPONENTS, entry.name, file), 'utf8'),
        tsx: resolve(COMPONENTS, entry.name, `${file.slice(0, -4)}.tsx`),
      })),
  );

type RingRule = { sheet: Sheet; selector: string; parts: string[] };

const ringRules: RingRule[] = [];
for (const sheet of sheets) {
  for (const rule of rules(stripComments(sheet.css))) {
    if (rule.selector.startsWith('@')) continue;
    if (!rule.selector.includes('[data-focus-visible]') && !rule.selector.includes(':focus-visible')) continue;
    const outlines = ownOutlines(rule.body);
    if (outlines.length === 0 || outlines.every((value) => value === 'none')) continue;
    const parts = [
      ...new Set(
        // The ring belongs to the element the focus pseudo sits on, not to a descendant it paints: in
        // `.rdk-checkbox[data-focus-visible] .rdk-checkbox__box` the focusable part is the checkbox, and a marker on
        // the decorative box would exclude nothing. Split into compounds and keep only the one carrying the pseudo.
        rule.selector
          .split(',')
          .flatMap((selector) => selector.split(/[\s>+~]+/))
          .filter((compound) => compound.includes('[data-focus-visible]') || compound.includes(':focus-visible'))
          .flatMap((compound) => [...compound.matchAll(/\.(rdk-[a-z0-9_-]+)/g)].map((match) => match[1]!)),
      ),
    ];
    ringRules.push({ sheet, selector: rule.selector.replace(/\s+/g, ' '), parts });
  }
}

const missing: string[] = [];
for (const rule of ringRules) {
  const lines = readFileSync(rule.sheet.tsx, 'utf8').split('\n');
  for (const part of rule.parts) {
    const sites = lines.flatMap((line, index) =>
      line.includes(`part('${part}'`) || line.includes(`markedName('${part}')`) ? [index] : [],
    );
    if (sites.length === 0) {
      missing.push(`${rule.sheet.name} · ${rule.selector} · ${part} (no call site in ${rule.sheet.tsx})`);
      continue;
    }
    for (const site of sites) {
      if (!openingTag(lines, site).includes('data-rdk-focus')) {
        missing.push(`${rule.sheet.name} · ${rule.selector} · ${part}`);
      }
    }
  }
}

describe('data-rdk-focus coverage', () => {
  it('found the ring rules it is supposed to judge', () => {
    // A parser that matches nothing passes every assertion below, so pin the shape of what it read.
    expect(sheets).toHaveLength(105);
    expect(ringRules.length).toBeGreaterThanOrEqual(50);
    expect(ringRules.flatMap((rule) => rule.parts).length).toBeGreaterThanOrEqual(50);
  });

  it('marks every part whose stylesheet draws a focus outline', () => {
    expect([...new Set(missing)].sort()).toEqual([]);
  });
});
