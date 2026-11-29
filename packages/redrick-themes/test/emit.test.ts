import { describe, expect, it } from 'vitest';
import { generateTheme, validateTheme } from '../src/emit.ts';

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
    expect(theme.tokens['color.bg.canvas']).toBe(theme.tokens['color.neutral.1']);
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
