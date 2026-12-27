import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CARET_GAP, CARET_SHAPES, Caret } from '../src/lib/caret.tsx';

/**
 * The house caret is one ray of the star, softened — not the star itself.
 *
 * A five-point star under a tooltip read as a badge glued to the bubble rather than as a pointer. The ray
 * is the star's own point at caret scale, drawn the way a system tooltip's tail sits: the base leaves the
 * bubble's edge horizontally (a fillet, no corner), the sides curve down, and the point is a quadratic
 * rather than an apex.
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
    expect(d.endsWith('14 0 Z')).toBe(true);
  });

  it('has a rounded point: the tip is a quadratic, not an apex', () => {
    // The quadratic reaches y=11 at its midpoint: (8.4 + 2·13.6 + 8.4) / 4.
    expect(path()).toContain('Q7 13.6 7.8 8.4');
  });

  it('is 14 × 11 and leaves the gap its drawn height needs', () => {
    const { container } = render(<Caret shape='star' />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('height')).toBe('11');
    expect(CARET_GAP.star).toBe(11);
    expect(CARET_SHAPES).toEqual(['star', 'rounded', 'wedge']);
  });
});
