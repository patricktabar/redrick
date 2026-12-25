import { describe, expect, it } from 'vitest';
import { contrastRatio, toOklch } from '../src/components/color-picker/color-picker.tsx';

const rgb = (hex: string): [number, number, number] => {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16)) as [number, number, number];
};

/**
 * The two readouts the picker computes itself. Both are WCAG's or Oklab's own numbers, so they can be
 * checked against a source that is not this file: 21:1 for black on white, 1:1 for a colour on itself,
 * and an sRGB red whose OKLCH lightness sits near 0.63.
 */
describe('color picker readouts', () => {
  it('measures white against black at 21:1', () => {
    expect(contrastRatio(rgb('#ffffff'), rgb('#000000'))).toBeCloseTo(21, 5);
  });

  it('measures a colour against itself at 1:1', () => {
    expect(contrastRatio(rgb('#c33a3f'), rgb('#c33a3f'))).toBeCloseTo(1, 5);
  });

  it('is symmetric', () => {
    const a = rgb('#c33a3f');
    const b = rgb('#fbf8f2');
    expect(contrastRatio(a, b)).toBeCloseTo(contrastRatio(b, a), 10);
  });

  it('knows the 4.5 threshold: accent on the canvas passes, warning-9 does not', () => {
    const canvas = rgb('#fbf8f2');
    expect(contrastRatio(rgb('#8e3334'), canvas)).toBeGreaterThan(4.5);
    expect(contrastRatio(rgb('#c98a24'), canvas)).toBeLessThan(4.5);
  });

  it('converts sRGB to OKLCH with the documented landmarks', () => {
    const white = toOklch(rgb('#ffffff'));
    expect(white.l).toBeCloseTo(1, 3);
    expect(white.c).toBeCloseTo(0, 3);

    const black = toOklch(rgb('#000000'));
    expect(black.l).toBeCloseTo(0, 3);

    // sRGB red is L ~ 0.628, C ~ 0.258, hue ~ 29deg in Oklab
    const red = toOklch(rgb('#ff0000'));
    expect(red.l).toBeCloseTo(0.628, 2);
    expect(red.c).toBeCloseTo(0.258, 2);
    expect(red.h).toBeCloseTo(29.23, 1);
  });

  it('keeps hue in [0, 360)', () => {
    for (const hex of ['#c33a3f', '#2f7a52', '#356f9e', '#7d5aa8', '#d8a05a']) {
      const { h } = toOklch(rgb(hex));
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(360);
    }
  });
});
