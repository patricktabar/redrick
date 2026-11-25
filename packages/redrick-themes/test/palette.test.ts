import { oklch, wcagContrast } from 'culori';
import { describe, expect, it } from 'vitest';
import { ensureContrast, synthesizeScale } from '../src/palette.ts';

const lightness = (hex: string) => oklch(hex)!.l!;

describe('synthesizeScale', () => {
  it('returns 12 gamut-safe hex steps', () => {
    const scale = synthesizeScale('#4f46e5', 'light');
    expect(scale).toHaveLength(12);
    expect(scale.every((hex) => /^#[0-9a-f]{6}$/.test(hex))).toBe(true);
  });

  it('is deterministic', () => {
    expect(synthesizeScale('#4f46e5', 'dark')).toEqual(synthesizeScale('#4f46e5', 'dark'));
  });

  it('descends monotonically in lightness for light schemes', () => {
    const values = synthesizeScale('#4f46e5', 'light').map(lightness);
    values.forEach((value, i) => {
      if (i > 0) expect(value).toBeLessThanOrEqual(values[i - 1]! + 1e-6);
    });
  });

  it('ascends monotonically for dark schemes', () => {
    const values = synthesizeScale('#4f46e5', 'dark').map(lightness);
    values.forEach((value, i) => {
      if (i > 0) expect(value).toBeGreaterThanOrEqual(values[i - 1]! - 1e-6);
    });
  });

  it('rejects invalid seeds', () => {
    expect(() => synthesizeScale('not-a-colour', 'light')).toThrow(/invalid colour seed/);
  });
});

describe('ensureContrast', () => {
  it('leaves an already compliant colour alone', () => {
    expect(ensureContrast('#000000', '#ffffff', 4.5)).toBe('#000000');
  });

  it('repairs a failing foreground', () => {
    const scale = synthesizeScale('#4f46e5', 'light');
    const fixed = ensureContrast(scale[10]!, scale[0]!, 4.5);
    expect(wcagContrast(fixed, scale[0]!)).toBeGreaterThanOrEqual(4.5);
  });
});
