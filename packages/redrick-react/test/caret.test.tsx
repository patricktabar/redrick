import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CARET_GAP, CARET_SHAPES, Caret } from '../src/lib/caret.tsx';

/**
 * The house caret is one ray of the star, not the star itself.
 *
 * A five-point star under a tooltip read as a badge glued to the bubble rather than as a pointer. The ray
 * is the star's own geometry at caret scale: apex angle 36°, base the chord between the two inner vertices
 * beside the apex — a triangle, which is what a ray is.
 */
describe('the star caret', () => {
  it('is a single ray — three points, not ten', () => {
    const { container } = render(<Caret shape='star' />);
    const fill = container.querySelector('[data-part="fill"]')!;
    const points = fill.getAttribute('d')!.match(/-?[\d.]+ -?[\d.]+/g) ?? [];
    expect(points).toHaveLength(3);
  });

  it('keeps the star ray angle: 9 wide over 14 tall is 35.6°', () => {
    const { container } = render(<Caret shape='star' />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('9');
    expect(svg.getAttribute('height')).toBe('14');
    // The apex is the lowest point, centred: the point meets the trigger, not a corner of the base.
    const fill = container.querySelector('[data-part="fill"]')!;
    const points = (fill.getAttribute('d')!.match(/-?[\d.]+ -?[\d.]+/g) ?? []).map((pair) =>
      pair.split(' ').map(Number),
    );
    const apex = points.reduce((lowest, point) => (point[1]! > lowest[1]! ? point : lowest));
    expect(apex[0]).toBe(4.5);
    expect(apex[1]).toBe(14);
  });

  it('leaves the gap the ray actually needs', () => {
    expect(CARET_GAP.star).toBe(14);
    expect(CARET_SHAPES).toEqual(['star', 'rounded', 'wedge']);
  });
});
