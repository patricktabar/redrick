import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * One label contract per size role.
 *
 * Every `__label` rule keeps `font-size` because that is what names its role, while the line box, tracking and
 * weight come from one shared role class in `styles/base.css` that the part composes. The ticket that added
 * this test had been hand-enumerated wrong three times, so nothing here is a list of selectors: the stylesheets
 * are the enumeration and the roles are read from the `font-size` token each rule declares.
 */
const ROOT = join(process.cwd(), 'src');
const COMPONENTS = join(ROOT, 'components');
const BASE = join(ROOT, 'styles', 'base.css');
const ROLES = ['label-md', 'label-sm', 'label-lg'] as const;
type Role = (typeof ROLES)[number];
/** `label-sm` (a caption on a mark) and `label-lg` (the dropzone label) are different roles, named here. */
const EXCEPTIONS = new Set<Role>(['label-sm', 'label-lg']);

const cssFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return cssFiles(path);
    return path.endsWith('.css') ? [path] : [];
  });

const tsxFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return tsxFiles(path);
    return path.endsWith('.tsx') ? [path] : [];
  });

type Rule = { file: string; selector: string; declarations: Record<string, string> };

/** Every rule body with the selector that owns it, counting braces because these sheets nest in layers and media. */
const rules = (file: string, css: string): Rule[] => {
  const found: Rule[] = [];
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
    const before = css.slice(0, open);
    const selector = before
      .slice(Math.max(before.lastIndexOf('}'), before.lastIndexOf(';'), before.lastIndexOf('{')) + 1)
      .trim();
    if (!selector || selector.startsWith('@') || selector.startsWith('/*')) continue;
    const declarations: Record<string, string> = {};
    for (const part of body.split(';')) {
      const colon = part.indexOf(':');
      if (colon === -1) continue;
      const property = part.slice(0, colon).trim();
      const value = part.slice(colon + 1).trim();
      if (property && value) declarations[property] = value;
    }
    if (Object.keys(declarations).length) found.push({ file, selector, declarations });
  }
  return found;
};

const readRules = (file: string) =>
  rules(file.replace(`${process.cwd()}/`, ''), readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''));

const componentRules = cssFiles(COMPONENTS).flatMap(readRules);
const baseRules = readRules(BASE);

const isLabelSelector = (selector: string) => /__label(?![\w-])/.test(selector);

/** Every `__label` rule that declares `font-size`, with the role its size token names. */
const labelRules = componentRules
  .filter((rule) => isLabelSelector(rule.selector) && rule.declarations['font-size'])
  .map((rule) => {
    const match = /^var\(--rdk-font-size-(label-(?:md|sm|lg))\)$/.exec(rule.declarations['font-size'] ?? '');
    return { ...rule, role: match?.[1] as Role | undefined };
  });

const roleContract = (role: Role) =>
  baseRules.find((rule) => rule.selector === `.rdk-label--${role.replace('label-', '')}`)?.declarations;

const tokenFor = (property: 'line-height' | 'letter-spacing' | 'font-weight', role: Role) =>
  `var(--rdk-${property}-${role})`;

const roleClass = (role: Role) => `rdk-label--${role.replace('label-', '')}`;

describe('label typography is one contract per size role', () => {
  it('enumerates every label rule and every role from the stylesheets', () => {
    expect(labelRules.length).toBeGreaterThanOrEqual(20);
    expect(new Set(labelRules.map((rule) => rule.role))).toEqual(new Set(ROLES));
    expect(labelRules.filter((rule) => !rule.role)).toEqual([]);
  });

  it('declares the three shared properties once per role, as tokens', () => {
    for (const role of ROLES) {
      const contract = roleContract(role);
      expect(contract, `.rdk-label--${role.replace('label-', '')} is missing from base.css`).toBeDefined();
      for (const property of ['line-height', 'letter-spacing', 'font-weight'] as const) {
        expect(contract?.[property], `.rdk-label--${role.replace('label-', '')} ${property}`).toBe(
          tokenFor(property, role),
        );
      }
    }
  });

  it('never copies line-height, letter-spacing or font-weight into a label rule', () => {
    const offenders = labelRules.flatMap((rule) =>
      ['line-height', 'letter-spacing', 'font-weight']
        .filter((property) => property in rule.declarations)
        .map((property) => `${rule.file} ${rule.selector} declares ${property}`),
    );
    expect(offenders).toEqual([]);
  });

  it('resolves every label rule to the full role contract', () => {
    const missing: string[] = [];
    for (const rule of labelRules) {
      if (!rule.role) continue;
      const contract = roleContract(rule.role);
      for (const property of ['line-height', 'letter-spacing', 'font-weight'] as const) {
        if (contract?.[property] !== tokenFor(property, rule.role)) {
          missing.push(`${rule.file} ${rule.selector} → ${rule.role} ${property}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('allows only the named roles to differ from label-md', () => {
    const md = roleContract('label-md');
    for (const role of ROLES) {
      const contract = roleContract(role);
      if (EXCEPTIONS.has(role)) {
        // The exceptions are explicit: each has its own role tokens, not label-md's copied over.
        expect(contract, `${role} is named as an exception`).toEqual({
          'line-height': tokenFor('line-height', role),
          'letter-spacing': tokenFor('letter-spacing', role),
          'font-weight': tokenFor('font-weight', role),
        });
      } else {
        expect(contract, `${role} must share label-md's contract`).toEqual(md);
      }
    }
  });

  it('never hardcodes font-weight in any label rule', () => {
    const labelish = [
      ...componentRules.filter((rule) => isLabelSelector(rule.selector)),
      ...baseRules.filter((rule) => /\.rdk-label--(?:md|sm|lg)\b/.test(rule.selector)),
    ];
    const offenders = labelish.flatMap((rule) => {
      const weight = rule.declarations['font-weight'];
      if (!weight) return [];
      const expected = /\.rdk-label--(md|sm|lg)\b/.exec(rule.selector)?.[1];
      const allowed = expected ? tokenFor('font-weight', `label-${expected}` as Role) : null;
      return weight === allowed ? [] : [`${rule.file} ${rule.selector}: font-weight: ${weight}`];
    });
    expect(offenders).toEqual([]);
  });

  it('applies the matching role class from every label part', () => {
    const sources = tsxFiles(COMPONENTS).map((file) => ({ file, source: readFileSync(file, 'utf8') }));
    const missing: string[] = [];
    for (const rule of labelRules) {
      if (!rule.role) continue;
      const tokens = [...rule.selector.matchAll(/\.(rdk-[\w-]+__label)\b/g)].map((match) => match[1]);
      for (const token of tokens) {
        const calls = new RegExp(`(?:part|cx)\\(\\s*'${token}'[^)]*\\)`, 'g');
        const matches = sources.flatMap(({ file, source }) =>
          [...source.matchAll(calls)].map((match) => ({ file, call: match[0] })),
        );
        expect(matches.length, `${token} is not rendered by a part`).toBeGreaterThan(0);
        for (const { file, call } of matches) {
          if (!call.includes(`'${roleClass(rule.role)}'`)) {
            missing.push(`${file}: ${call}`);
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });

  /**
   * ask-franco#1398. The report quoted `select.css` missing line-height, tracking and weight while
   * `text-field.css` had them — true on 0.30.0, before the role moved to base.css (#426). The regression is
   * pinned here at the Select label itself: the sheet keeps only the role name and the ink, `.rdk-label--md`
   * owns the other three properties, and both Select label branches (single and multi) compose the class.
   */
  describe('the Select label carries the complete label-md role', () => {
    const sheetRule = componentRules.find(
      (rule) => rule.file.endsWith('components/select/select.css') && rule.selector === '.rdk-select__label',
    );

    it('the sheet names the role and leaves line-height, tracking and weight to .rdk-label--md', () => {
      expect(sheetRule?.declarations['font-size']).toBe('var(--rdk-font-size-label-md)');
      expect(sheetRule?.declarations['color']).toBe('var(--rdk-color-fg-default)');
      for (const property of ['line-height', 'letter-spacing', 'font-weight'] as const) {
        expect(sheetRule?.declarations[property], `${property} must not be copied into the sheet`).toBeUndefined();
      }
    });

    it('the role class declares the three properties from the label-md tokens', () => {
      expect(roleContract('label-md')).toEqual({
        'line-height': 'var(--rdk-line-height-label-md)',
        'letter-spacing': 'var(--rdk-letter-spacing-label-md)',
        'font-weight': 'var(--rdk-font-weight-label-md)',
      });
    });

    it('both Select label branches compose the role class beside their own', () => {
      for (const file of ['select.tsx', 'multi-select.tsx']) {
        const source = readFileSync(join(COMPONENTS, 'select', file), 'utf8');
        expect(source, `${file} composes rdk-label--md on the label`).toMatch(
          /cx\('rdk-select__label',\s*'rdk-label--md'/,
        );
      }
    });
  });
});
