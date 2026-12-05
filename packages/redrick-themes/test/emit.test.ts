import { describe, expect, it } from 'vitest';
import { generateTheme, validateTheme } from '../src/emit.ts';
import { contrastRatio, hueOf } from '../src/palette.ts';
import { oklch } from 'culori';

const light = {
  id: 'acme-light',
  name: 'Acme Light',
  scheme: 'light' as const,
  palette: { neutral: '#71717a', accent: '#4f46e5' },
};

describe('generateTheme', () => {
  it('produces a compliant theme from two seeds', () => {
    const theme = generateTheme(light);
    expect(theme.audit.failures).toEqual([]);
    expect(theme.tokens['tone.accent.on-solid']).toMatch(/^#[0-9a-f]{6}$/);
    // Light puts the page on step 2 and cards on step 1, the same ladder the presets ship.
    expect(theme.tokens['color.bg.canvas']).toBe(theme.tokens['color.neutral.2']);
    expect(theme.tokens['color.bg.surface']).toBe(theme.tokens['color.neutral.1']);
  });

  it('emits a scoped css block with scale and scheme', () => {
    const { css } = generateTheme({ ...light, scale: 1.125, radiusScale: 0.5 });
    expect(css).toContain('[data-rdk-theme="acme-light"]');
    expect(css).toContain('@layer rdk.theme.variant');
    expect(css).toContain('--rdk-color-bg-canvas:');
    expect(css).toContain('--rdk-tone-danger-solid:');
    expect(css).toContain('--rdk-scale-space: 1.125;');
    expect(css).toContain('color-scheme: light;');
  });

  it('rejects a malformed id', () => {
    expect(() => generateTheme({ ...light, id: 'Acme Light' })).toThrow();
  });

  it('validateTheme returns facets and audit', () => {
    const { parsed, audit } = validateTheme(light);
    expect(parsed.id).toBe('acme-light');
    expect(audit.ok).toBe(true);
  });
});

describe('surface roles inside the theme block', () => {
  const dark = { ...light, id: 'acme-dark', scheme: 'dark' as const };

  /**
   * `--rdk-color-bg-sunken: var(--rdk-color-neutral-3)` is resolved where it is declared, on :root, so
   * a theme scoped to a subtree inherits the light step unless it restates the ladder itself. Every
   * table header in a dark theme was #e9e9eb until this held.
   */
  it('restates the sunken, raised and field steps from the theme ramp', () => {
    const lightTheme = generateTheme(light);
    const darkTheme = generateTheme(dark);

    expect(lightTheme.tokens['color.bg.sunken']).toBe(lightTheme.tokens['color.neutral.3']);
    expect(darkTheme.tokens['color.bg.sunken']).toBe(darkTheme.tokens['color.neutral.1']);
    expect(darkTheme.tokens['color.bg.sunken']).not.toBe(lightTheme.tokens['color.bg.sunken']);
    expect(darkTheme.tokens['color.bg.raised']).toBe(darkTheme.tokens['color.neutral.3']);
    expect(darkTheme.css).toContain('--rdk-color-bg-sunken:');
  });

  it('restates the tooltip pair per scheme', () => {
    expect(generateTheme(light).tokens['color.tooltip.bg']).toBe(generateTheme(light).tokens['color.neutral.12']);
    expect(generateTheme(dark).tokens['color.tooltip.bg']).toBe(generateTheme(dark).tokens['color.neutral.6']);
    expect(generateTheme(dark).tokens['color.tooltip.fg']).toBe(generateTheme(dark).tokens['color.neutral.12']);
  });

  it('keeps ink on tone and tone text out of the inherited values', () => {
    const theme = generateTheme(dark);
    expect(theme.tokens['color.fg.on-accent']).toBe(theme.tokens['tone.accent.on-solid']);
    expect(theme.tokens['color.fg.success']).toBeDefined();
    expect(theme.tokens['color.fg.warning']).toBeDefined();
  });
});

describe('surface tint', () => {
  /**
   * Surfaces take a cast from the accent instead of sitting on a grey: a card in a red theme is a bed
   * of pale red. The whole ramp leans (a pink card next to a violet border reads as two greys), and the
   * surface steps carry extra chroma.
   */
  it('leans the surface steps toward the accent', () => {
    const red = generateTheme({ ...light, palette: { neutral: '#6f6764', accent: '#cc2936' } });
    const grey = generateTheme({ ...light, palette: { neutral: '#6f6764', accent: '#6f6764' } });

    const surface = red.tokens['color.neutral.2']!;
    const plain = grey.tokens['color.neutral.2']!;
    const chroma = (hex: string) => oklch(hex)?.c ?? 0;
    const angle = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

    expect(chroma(surface)).toBeGreaterThan(chroma(plain));
    expect(angle(hueOf(surface), hueOf('#cc2936'))).toBeLessThan(30);
  });
});

describe('chart palette inside the theme block', () => {
  /**
   * `--rdk-chart-1` pointed at a primitive on :root, so every preset drew the default indigo series
   * over its own colours. The categorical set now rotates off the accent hue.
   */
  it('rotates the series off the accent and restates the chrome', () => {
    const warm = generateTheme({ ...light, id: 'warm-light', palette: { neutral: '#887052', accent: '#c25e3e' } });
    const cool = generateTheme(light);

    expect(warm.tokens['chart.1']).not.toBe(cool.tokens['chart.1']);
    expect(warm.tokens['chart.grid']).toBe(warm.tokens['color.neutral.4']);
    expect(warm.tokens['chart.label']).toBe(warm.tokens['color.neutral.11']);
    expect(warm.css).toContain('--rdk-chart-1:');
  });

  it('keeps every series at 3:1 against the canvas it is drawn on', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const theme = generateTheme({ ...light, id: `c-${scheme}`, scheme });
      const canvas = theme.tokens['color.bg.canvas']!;
      for (let index = 1; index <= 8; index += 1) {
        const series = theme.tokens[`chart.${index}`]!;
        expect(contrastRatio(series, canvas)).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

describe('scale tokens inside the theme block', () => {
  /**
   * Derived tokens like `--rdk-radius-md: calc(8px * var(--rdk-scale-radius))` are resolved where
   * they are declared (:root), so a theme scoped to a subtree has to restate them with the factor
   * baked in — otherwise the Density and Radius controls change nothing outside the root element.
   */
  it('restates radius, space and type tokens with the factors applied', () => {
    const { css } = generateTheme({ ...light, scale: 0.875, radiusScale: 0, fontScale: 1.15 });
    expect(css).toContain('--rdk-radius-md: calc(8px * 0);');
    expect(css).toContain('--rdk-space-400: calc(16px * 0.875);');
    expect(css).toContain('--rdk-font-size-md: calc(0.875rem * 1.15);');
    expect(css).toContain('--rdk-icon-size-md: calc(16px * 0.875);');
  });

  it('leaves no unresolved scale reference in the block', () => {
    const { css } = generateTheme({ ...light, scale: 1.2, radiusScale: 1.5, fontScale: 0.9 });
    const block = css.slice(css.indexOf('{'), css.lastIndexOf('}'));
    expect(block).not.toContain('var(--rdk-scale-space)');
    expect(block).not.toContain('var(--rdk-scale-radius)');
    expect(block).not.toContain('var(--rdk-scale-font)');
  });
});
