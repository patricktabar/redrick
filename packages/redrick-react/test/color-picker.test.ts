import { describe, expect, it } from 'vitest';
import { contrastRatio, parseColorInput, toOklch, writeColor } from '../src/components/color-picker/color-picker.tsx';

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

/**
 * The field writes one format and reads four. These are the two ends of that promise: whatever the
 * field writes, it must read back to the same colour, and a string it cannot parse must be refused
 * rather than silently coerced.
 */
describe('colour formats', () => {
  const red = parseColorInput('#ba4546');
  if (!red) throw new Error('the fixture has to parse');

  it.each(['hex', 'rgb', 'hsl', 'oklch'] as const)('round-trips %s', (format) => {
    const written = writeColor(red, format, false);
    const back = parseColorInput(written.toLowerCase());
    expect(back).not.toBeNull();
    // a format with fewer digits loses precision: one step of 255 is the tolerance.
    for (const channel of ['red', 'green', 'blue'] as const) {
      expect(Math.abs(back!.getChannelValue(channel) - red.getChannelValue(channel))).toBeLessThanOrEqual(1);
    }
  });

  it('parses oklch() itself, which React Aria does not', () => {
    const parsed = parseColorInput('oklch(0.7 0.1 250)');
    expect(parsed).not.toBeNull();
    const hex = parsed!.toString('hex').toLowerCase();
    expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    // oklch(0.7 0.1 250) is a mid blue: more blue than red, by a distance.
    const [r, , b] = rgb(hex);
    expect(b).toBeGreaterThan(r + 40);
  });

  it('carries the alpha channel only when it is asked for', () => {
    const translucent = parseColorInput('rgba(186, 69, 70, 0.55)')!;
    expect(writeColor(translucent, 'hex', false).toLowerCase()).toBe('#ba4546');
    expect(writeColor(translucent, 'hex', true)).toBe('#ba45468c');
    expect(writeColor(translucent, 'rgb', true)).toBe('rgb(186 69 70 / 0.55)');
    expect(writeColor(translucent, 'oklch', true)).toContain(' / 0.55)');
  });

  it('refuses what it cannot parse', () => {
    for (const input of ['', 'not a colour', '#12345', 'rgb(1, 2)', 'oklch(0.7 0.1)', 'hsl(a b c)']) {
      expect(parseColorInput(input)).toBeNull();
    }
  });

  /*
   * The area hands back a colour in whatever space the picker is in. Asking that colour for its 'red'
   * channel throws `Unsupported color channel: red`, which is what took the story down when the handle was
   * dragged — the readout runs on every frame of the drag.
   */
  it('writes any colour space, not only rgb', () => {
    const base = parseColorInput('hsl(350 44% 51%)')!;
    for (const color of [base, base.toFormat('hsb'), parseColorInput('oklch(0.55 0.15 20)')!]) {
      expect(() => writeColor(color, 'hex', false)).not.toThrow();
      expect(writeColor(color, 'hex', false)).toMatch(/^#[0-9a-f]{6}$/);
      expect(writeColor(color, 'rgb', false)).toMatch(/^rgb\(/);
      expect(writeColor(color, 'hsl', false)).toMatch(/^hsl\(/);
    }
    // And it still reads the same colour it was given.
    expect(writeColor(base, 'hex', false)).toBe(writeColor(base.toFormat('rgb'), 'hex', false));
  });
});
