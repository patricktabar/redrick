import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CARET_GAP, CARET_SHAPES, Caret } from '../src/lib/caret.tsx';

/**
 * The house caret is one ray of the star, softened — not the star itself.
 *
 * A five-point star under a tooltip read as a badge glued to the bubble rather than as a pointer. The ray
 * is the star's own point at caret scale, drawn like a system tooltip's tail: the base sweeps out of the
 * bubble edge in two concave fillets, the sides rise into a rounded point (a quadratic, not an apex), and
 * the proportions follow the reference tail — 46 × 26, so 1.8 : 1.
 */
describe('the star caret', () => {
  const path = () => {
    const { container } = render(<Caret shape='star' />);
    return container.querySelector('[data-part="fill"]')!.getAttribute('d')!;
  };

  it('is a single ray, drawn with curves and no straight corner', () => {
    const d = path();
    expect(d).not.toMatch(/L/);
    expect(d).toMatch(/^M0 0 C/);
    // The base spans the whole width on the bubble edge, so the silhouette leaves it tangentially.
    expect(d.endsWith('20 0 Z')).toBe(true);
  });

  it('has a rounded point: the tip is a quadratic, not an apex', () => {
    // The quadratic reaches y=10 at its midpoint: (8.71 + 2·11.29 + 8.71) / 4.
    expect(path()).toContain('Q10 11.29 12.43 8.71');
  });

  it('keeps the reference tail proportion — 20 × 10 is 2 : 1 — and the gap its height needs', () => {
    const { container } = render(<Caret shape='star' />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('20');
    expect(svg.getAttribute('height')).toBe('10');
    expect(CARET_GAP.star).toBe(10);
    expect(CARET_SHAPES).toEqual(['star', 'rounded', 'wedge']);
  });
});
