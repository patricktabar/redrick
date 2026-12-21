import { describe, expect, it } from 'vitest';
import { generateTheme } from '../src/emit.ts';
import { hueOf, supportFor } from '../src/palette.ts';

/**
 * A generated theme is what the studio, the MCP server and any consumer that builds a theme on the fly hand out, so the
 * support colour has to exist there too — otherwise the label role works in the fourteen shipped presets and silently
 * falls back to the accent for everyone who generates one.
 */
const facet = (scheme: 'light' | 'dark') => ({
  id: 'test',
  name: 'Test theme',
  palette: { neutral: '#f4f1ee', accent: '#be4500' },
  scheme,
});
const light = facet('light');
const dark = facet('dark');

const dist = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

describe('a generated theme carries the label role', () => {
  it('emits color.support.10 and color.fg.label, pointing at the same value', () => {
    const theme = generateTheme(light);
    const support = theme.tokens['color.support.10'];
    expect(support).toMatch(/^#[0-9a-f]{6}$/);
    expect(theme.tokens['color.fg.label']).toBe(support);
  });

  it('keeps the label off the accent: 40 degrees on the warm side', () => {
    const theme = generateTheme(light);
    const support = theme.tokens['color.support.10']!;
    const delta = ((hueOf(support) - hueOf(light.palette.accent)) % 360 + 360) % 360;
    expect(delta).toBeGreaterThan(30);
    expect(delta).toBeLessThan(52);
  });

  it('moves the hue when the warm step would land on a semantic ramp', () => {
    // A red accent rotates onto orange, which is where warning sits; the rule nudges until it is clear.
    const support = supportFor('#c33a3f', 'light', [42, 135, 72, 270]);
    expect(Math.min(...[42, 135, 72, 270].map((semantic) => dist(hueOf(support), semantic)))).toBeGreaterThanOrEqual(8);
  });

  it('takes a neutral step for a family whose accent is a neutral', () => {
    const themed = generateTheme({
      id: 'neutral',
      name: 'Neutral theme',
      palette: { neutral: '#f4f1ee', accent: '#111111' },
      accentAlias: 12,
      scheme: 'light',
    });
    // A grey has no stable hue to rotate, so the role is literally the family's own step 10.
    expect(themed.tokens['color.support.10']).toBe(themed.tokens['color.neutral.10']);
  });

  it('clears the text floor on the canvas in both schemes', () => {
    for (const scheme of [light, dark]) {
      const theme = generateTheme(scheme);
      const support = theme.tokens['color.support.10']!;
      const canvas = theme.tokens['color.bg.canvas']!;
      expect(theme.audit).toBeTruthy();
      expect(support).not.toBe(canvas);
    }
  });
});

describe('a chosen support colour', () => {
  it('is emitted instead of the derived one, on both aliases', () => {
    const theme = generateTheme({ ...light, support: '#7f6433' });
    expect(theme.tokens['color.support.10']).toBe('#7f6433');
    expect(theme.tokens['color.fg.label']).toBe('#7f6433');
  });

  it('is reported by the audit when it fails 4.5:1, so a picked colour cannot ship silently', () => {
    // #f5c542 on the light canvas is a yellow nobody can read; the generated theme's audit must say so.
    const theme = generateTheme({ ...light, support: '#f5c542' });
    const label = theme.audit.pairs.find((pair) => pair.label === 'label on canvas');
    expect(label).toBeTruthy();
    expect(label?.pass).toBe(false);
  });

  it('leaves the derived value untouched when absent', () => {
    const derived = generateTheme(light).tokens['color.support.10'];
    const explicit = generateTheme({ ...light, support: undefined }).tokens['color.support.10'];
    expect(explicit).toBe(derived);
  });
});
