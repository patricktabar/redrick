import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const packageRoot = new URL('..', import.meta.url).pathname;
execFileSync('node', ['build.mjs'], { cwd: packageRoot, stdio: 'pipe' });

const css = readFileSync(new URL('../dist/tokens.css', import.meta.url), 'utf8');
const densityCss = readFileSync(new URL('../dist/density.css', import.meta.url), 'utf8');
const tokens = JSON.parse(readFileSync(new URL('../dist/tokens.json', import.meta.url), 'utf8')) as Array<{
  path: string;
  name: string;
  value: string;
}>;

describe('token build', () => {
  it('emits primitives with the rdk prefix', () => {
    expect(css).toContain('--rdk-color-neutral-1:');
    expect(css).toContain('--rdk-color-accent-9:');
  });

  it('wraps sized tokens in the scale calc', () => {
    expect(css).toMatch(/--rdk-space-300: calc\(12px \* var\(--rdk-scale-space\)\)/);
    expect(css).toMatch(/--rdk-radius-md: calc\(8px \* var\(--rdk-scale-radius\)\)/);
  });

  it('keeps semantic aliases as var references', () => {
    // Which step backs a role is the ladder's business (`SURFACE_LADDER`), not this test's: what has to
    // survive the build is the alias, so a theme can restate the step without touching component CSS.
    expect(css).toMatch(/--rdk-color-bg-canvas: var\(--rdk-color-neutral-\d+\)/);
    expect(css).toMatch(/--rdk-tone-accent-solid: var\(--rdk-color-accent-9\)/);
  });

  it('emits the tone tier for all five tones', () => {
    for (const tone of ['neutral', 'accent', 'danger', 'success', 'warning']) {
      expect(css).toContain(`--rdk-tone-${tone}-subtle:`);
      expect(css).toContain(`--rdk-tone-${tone}-on-solid:`);
    }
  });

  it('emits the dark theme with both selectors', () => {
    const dark = readFileSync(new URL('../dist/themes/redrick-dark.css', import.meta.url), 'utf8');
    expect(dark).toContain('[data-rdk-theme="redrick-dark"]');
    expect(dark).toContain('[data-rdk-palette="redrick"][data-rdk-scheme="dark"]');
    expect(dark).toContain('@layer rdk.theme.variant');
  });

  it('writes the machine-readable artifact', () => {
    const paths = tokens.map((t) => t.path);
    expect(paths).toContain('color.bg.canvas');
    expect(paths).toContain('tone.accent.solid');
    for (let step = 1; step <= 12; step++) expect(paths).toContain(`color.neutral.${step}`);
  });
});

describe('density output', () => {
  it('emits the three levels with their scale factors', () => {
    for (const [level, factor] of [
      ['compact', '0.875'],
      ['comfortable', '1'],
      ['spacious', '1.125'],
    ]) {
      expect(densityCss).toContain(`[data-rdk-density='${level}']`);
      expect(densityCss).toContain(`--rdk-scale-space: ${factor};`);
    }
  });

  it('stays unlayered so a preset cannot pin the scale back', () => {
    expect(densityCss).not.toMatch(/^@layer/m);
  });

  it('touches space only', () => {
    expect(densityCss).not.toContain('--rdk-scale-font');
    expect(densityCss).not.toContain('--rdk-scale-radius');
  });
});

describe('default theme layer', () => {
  it('writes the :root default inside rdk.theme.default, below the variants', () => {
    // Unlayered, this block beats every `[data-rdk-theme]` rule (unlayered styles win over layered
    // ones), so a consumer importing styles.css could never switch scheme.
    expect(css).toMatch(/@layer rdk\.theme\.default \{\s*:root \{/);
    const tail = css.slice(css.lastIndexOf('@layer rdk.theme.default'));
    expect(tail).toContain(':root {');
    expect(tail.trimEnd().endsWith('}')).toBe(true);
  });
});

