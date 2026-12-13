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

/**
 * A theme file is loaded *instead of* the default one, on a page whose `:root` may carry nothing else.
 * Every role a component reads therefore has to be declared inside the theme's own block and resolve
 * from the theme's own ramp — a semantic alias left to `:root` keeps the light value on a dark page
 * (the defect that shipped as a graphite specimen whose dark half was not dark).
 */
type Declarations = Map<string, string>;

function declarationsOf(css: string, selector: string): Declarations {
  const out: Declarations = new Map();
  postcss.parse(css).walkRules((rule) => {
    if (rule.selector !== selector) return;
    rule.walkDecls((decl) => {
      out.set(decl.prop, decl.value.trim());
    });
  });
  return out;
}

/** Resolves `var(--rdk-…)` chains inside one block. Throws when a reference leaves the block. */
function resolve(name: string, declarations: Declarations, seen: Set<string> = new Set()): string {
  const value = declarations.get(name);
  if (value === undefined) throw new Error(`${name} is not declared in this block`);
  if (seen.has(name)) throw new Error(`${name} refers to itself`);
  // One branch per reference: two stops of one gradient legitimately name the same step.
  const branch = new Set(seen).add(name);
  return value.replace(/var\((--rdk-[a-z0-9-]+)\)/g, (_, reference: string) =>
    resolve(reference, declarations, branch),
  );
}

const luminance = (hex: string): number => {
  const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const [r, g, b] = channels.map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

/**
 * The guard. `rootNames` is what `tokens.css` declares on :root, so a role added to the token set is
 * covered here without editing the test; `scheme` comes from the file's own name and is asserted
 * against `color-scheme`, which a dark file must carry or native controls stay light.
 */
function assertSelfContained(id: string, declarations: Declarations, rootNames: Set<string>, scheme: 'light' | 'dark') {
  const missing = [...rootNames].filter((name) => !declarations.has(name));
  expect(missing, `${id} leaves ${missing.length} role(s) to :root`).toEqual([]);
  expect(declarations.get('color-scheme'), `${id} declares the wrong color-scheme`).toBe(scheme);

  for (const [name, value] of declarations) {
    if (!value.includes('var(')) continue;
    expect(() => resolve(name, declarations), `${name} points outside its own block`).not.toThrow();
  }

  const canvas = resolve('--rdk-color-bg-canvas', declarations);
  const ink = resolve('--rdk-color-fg-default', declarations);
  const border = resolve('--rdk-color-border-default', declarations);
  const field = resolve('--rdk-color-bg-field', declarations);
  for (const [role, value] of Object.entries({ canvas, ink, border, field })) {
    expect(value, `${id} ${role} is not a resolved colour`).toMatch(/^#[0-9a-f]{6}$/i);
  }

  // The scheme is readable from the values, not only from the filename.
  if (scheme === 'dark') {
    expect(luminance(canvas), `${id} canvas is light`).toBeLessThan(0.1);
    expect(luminance(ink), `${id} ink is not light`).toBeGreaterThan(0.5);
  } else {
    expect(luminance(canvas), `${id} canvas is dark`).toBeGreaterThan(0.7);
    expect(luminance(ink), `${id} ink is not dark`).toBeLessThan(0.15);
  }
  // A field surface is a window to the page in both schemes; it must not fall back to a default.
  expect(field, `${id} field surface does not follow the ladder`).toBe(canvas);
}

describe('theme self-containment', () => {
  const themesDir = new URL('../dist/themes/', import.meta.url);
  const rootNames = new Set([...declarationsOf(css, ':root').keys()].filter((name) => name.startsWith('--rdk-')));
  const variantFiles = readdirSync(themesDir).filter((name) => /-(light|dark)\.css$/.test(name));

  it('covers every variant', () => {
    expect(variantFiles.length).toBe(28);
    expect(rootNames.size).toBeGreaterThan(300);
  });

  it.each(variantFiles)('%s declares every role and resolves its own scheme', (file) => {
    const id = file.replace(/\.css$/, '');
    const source = readFileSync(new URL(file, themesDir), 'utf8');
    const scheme = id.endsWith('-dark') ? 'dark' : 'light';
    assertSelfContained(id, declarationsOf(source, `[data-rdk-theme="${id}"]`), rootNames, scheme);
  });

  it('gives the palette-scheme selector the same declarations', () => {
    const family = 'graphite';
    for (const scheme of ['light', 'dark'] as const) {
      const source = readFileSync(new URL(`${family}-${scheme}.css`, themesDir), 'utf8');
      const themed = declarationsOf(source, `[data-rdk-theme="${family}-${scheme}"]`);
      const palette = declarationsOf(source, `[data-rdk-palette="${family}"][data-rdk-scheme="${scheme}"]`);
      expect(palette).toEqual(themed);
    }
  });

  it('would fail on the defect the ticket reported', () => {
    // The guard only matters if it bites: a block that keeps the ramps and drops the semantic
    // mappings is exactly what shipped, and it must fail on the very first missing role.
    const source = readFileSync(new URL('graphite-dark.css', themesDir), 'utf8');
    const rampsOnly = declarationsOf(source, '[data-rdk-theme="graphite-dark"]');
    for (const name of [...rampsOnly.keys()]) {
      if (name.startsWith('--rdk-color-neutral-') || name.startsWith('--rdk-color-accent-')) continue;
      rampsOnly.delete(name);
    }
    expect(() => assertSelfContained('graphite-dark', rampsOnly, rootNames, 'dark')).toThrow();
  });

  it('aliases graphite’s accent to the text ink, and nothing else', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const declarations = declarationsOf(
        readFileSync(new URL(`graphite-${scheme}.css`, themesDir), 'utf8'),
        `[data-rdk-theme="graphite-${scheme}"]`,
      );
      expect(declarations.get('--rdk-color-accent-9')).toBe('var(--rdk-color-neutral-12)');
      expect(declarations.get('--rdk-color-accent-11')).toBe('var(--rdk-color-neutral-12)');
      expect(resolve('--rdk-color-accent-9', declarations)).toBe(resolve('--rdk-color-fg-default', declarations));
      expect(resolve('--rdk-color-focus-ring', declarations)).toBe(resolve('--rdk-color-fg-default', declarations));
    }

    // Another family keeps a ramp of its own: the alias is a family facet, not a global behaviour.
    const ember = declarationsOf(
      readFileSync(new URL('ember-dark.css', themesDir), 'utf8'),
      '[data-rdk-theme="ember-dark"]',
    );
    expect(ember.get('--rdk-color-accent-9')).toMatch(/^#[0-9a-f]{6}$/i);
    expect(ember.get('--rdk-color-accent-9')).not.toBe('var(--rdk-color-neutral-12)');
  });
});
