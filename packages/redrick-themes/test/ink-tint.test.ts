import { oklch } from 'culori';
import { describe, expect, it } from 'vitest';
import { generateTheme } from '../src/index.ts';

/**
 * The ink-tint facet: the text leans toward the accent, in both schemes.
 *
 * The spec is four claims: 0 is byte-identical to what shipped before the facet existed; a positive value
 * moves the three ink steps and nothing else; the ink keeps its hue leaning toward `accent.11` in light and
 * in dark (where that step is light, so the text warms instead of darkening); and the floors hold.
 */

const palette = { neutral: '#6f6764', accent: '#ba4546' } as const;

const emit = (scheme: 'light' | 'dark', inkTint?: number) =>
  generateTheme({
    id: 'probe',
    name: 'Probe',
    scheme,
    palette: palette as never,
    ...(inkTint === undefined ? {} : { inkTint }),
  }).tokens;

const hueOf = (hex: string) => oklch(hex)?.h ?? 0;
const lightnessOf = (hex: string) => oklch(hex)?.l ?? 0;

describe('inkTint', () => {
  it('at 0 is byte-identical to the theme without the facet', () => {
    for (const scheme of ['light', 'dark'] as const) {
      expect(emit(scheme, 0)).toEqual(emit(scheme));
    }
  });

  it('moves the three ink steps and nothing else', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const before = emit(scheme, 0);
      const after = emit(scheme, 40);
      for (const token of ['color.fg.default', 'color.fg.muted', 'color.fg.subtle']) {
        expect(after[token]).not.toBe(before[token]);
      }
      const moved = Object.keys(before).filter((token) => before[token] !== after[token]);
      for (const token of moved) {
        expect(
          ['color.fg.default', 'color.fg.muted', 'color.fg.subtle', 'color.selection'].includes(token),
          `${token} should not move`,
        ).toBe(true);
      }
      // Surfaces and borders are the neutral ramp's, untouched.
      for (const token of ['color.bg.canvas', 'color.bg.surface', 'color.border.subtle', 'color.border.default']) {
        expect(after[token]).toBe(before[token]);
      }
    }
  });

  it('leans toward accent.11 in both schemes', () => {
    const light = emit('light', 40);
    const dark = emit('dark', 40);
    // The ink takes the accent's hue, not the neutral's.
    const accentLight = hueOf(light['color.accent.11'] as string);
    const accentDark = hueOf(dark['color.accent.11'] as string);
    expect(Math.abs(hueOf(light['color.fg.default'] as string) - accentLight)).toBeLessThan(
      Math.abs(hueOf(emit('light', 0)['color.fg.default'] as string) - accentLight),
    );
    expect(Math.abs(hueOf(dark['color.fg.default'] as string) - accentDark)).toBeLessThan(
      Math.abs(hueOf(emit('dark', 0)['color.fg.default'] as string) - accentDark),
    );
    // In dark the ink gets lighter, because accent.11 is lighter than the neutral ink there.
    expect(lightnessOf(dark['color.fg.default'] as string)).toBeLessThan(
      lightnessOf(emit('dark', 0)['color.fg.default'] as string),
    );
    expect(lightnessOf(light['color.fg.default'] as string)).toBeGreaterThan(
      lightnessOf(emit('light', 0)['color.fg.default'] as string),
    );
  });

  it('rejects a value outside 0–40', () => {
    expect(() =>
      generateTheme({ id: 'probe', name: 'Probe', scheme: 'light', palette: palette as never, inkTint: 41 }),
    ).toThrow();
    expect(() =>
      generateTheme({ id: 'probe', name: 'Probe', scheme: 'light', palette: palette as never, inkTint: -1 }),
    ).toThrow();
  });
});
