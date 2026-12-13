import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import postcss from 'postcss';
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

describe('emitted CSS', () => {
  const dist = new URL('../dist/', import.meta.url);

  it('balances every file in dist', () => {
    for (const file of readdirSync(dist).filter((name) => name.endsWith('.css'))) {
      const css = readFileSync(new URL(file, dist), 'utf8');
      let depth = 0;
      for (const char of css) {
        if (char === '{') depth += 1;
        else if (char === '}') depth -= 1;
      }
      expect(depth, `${file} brace depth`).toBe(0);
    }
  });

  it('parses every file in dist with postcss', () => {
    // 0.3.0 shipped tokens.css with one `}` too many: browsers tolerated it, Tailwind v4 did not.
    for (const file of readdirSync(dist).filter((name) => name.endsWith('.css'))) {
      const css = readFileSync(new URL(file, dist), 'utf8');
      expect(() => postcss.parse(css, { from: file }), file).not.toThrow();
    }
  });

  it('carries the default theme in its own layer, below the variants', () => {
    expect(css).toMatch(/@layer rdk\.tokens \{/);
    expect(css).toMatch(/@layer rdk\.theme\.default \{\n:root \{/);
    // The layer's close is the file's last brace, so nothing follows the default block.
    expect(css.trimEnd().endsWith('}')).toBe(true);
  });
});

describe('material tokens', () => {
  it('emits the four materials with their references resolved', () => {
    expect(css).toContain('--rdk-material-gradient-linear: linear-gradient(135deg, var(--rdk-color-accent-9)');
    expect(css).toContain('--rdk-material-gradient-mesh: radial-gradient(');
    expect(css).toContain('--rdk-material-pattern-grid: radial-gradient(circle at 1px 1px, var(--rdk-color-neutral-8)');
    expect(css).toContain('--rdk-material-pattern-hatch: repeating-linear-gradient(45deg, var(--rdk-color-accent-9)');
    expect(css).toContain('--rdk-material-pattern-grid-size: 12px;');
    expect(css).toContain('--rdk-material-glass-blur: 14px;');
    expect(css).toContain('--rdk-material-glass-surface: var(--rdk-color-neutral-1);');
    expect(css).toContain('--rdk-material-glass-opacity: 0.55;');
  });

  it('never ships an unresolved DTCG reference inside a material', () => {
    // A composite value is a string, so a broken reference would survive the build as literal "{color.x}"
    // and reach a browser as an invalid gradient. This is the assertion that catches it.
    const materials = [...css.matchAll(/--rdk-material-[a-z-]+:[^;]+;/g)].map((m) => m[0]);
    expect(materials.length).toBeGreaterThanOrEqual(8);
    for (const declaration of materials) expect(declaration).not.toMatch(/\{[a-z0-9.]+\}/i);
  });

  it('carries the display weight, one step below regular', () => {
    expect(css).toContain('--rdk-font-weight-light: 350;');
    expect(css).toContain('--rdk-font-weight-display: var(--rdk-font-weight-light);');
  });
});
