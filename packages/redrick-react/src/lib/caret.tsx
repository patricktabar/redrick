export const CARET_SHAPES = ['wedge', 'rounded'] as const;

export type CaretShape = (typeof CARET_SHAPES)[number];

interface Geometry {
  width: number;
  height: number;
  viewBox: string;
  /** The closed outline, filled with the surface behind it. */
  fill: string;
  /** The same outline with the base left open, so a stroke can trace the visible edge and not the seam. */
  stroke: string;
}

/**
 * Both carets point **down**, which is what a top-placed overlay needs; the other three placements rotate them.
 *
 * The rounded one is two concave fillets and a rounded tip — the shape a wedge cannot produce. The fillets leave
 * the base horizontally and arrive at the slope, and the tip is a quarter of the height, so the peak stays a
 * peak instead of becoming a dome.
 */
const GEOMETRY: Record<CaretShape, Geometry> = {
  wedge: {
    width: 10,
    height: 5,
    viewBox: '0 0 10 5',
    fill: 'M0 0 L5 5 L10 0 Z',
    stroke: 'M0 0 L5 5 L10 0',
  },
  rounded: {
    width: 20,
    height: 10,
    viewBox: '0 0 20 10',
    fill: 'M0 0 C0 3.1 1.1 4.4 3.3 6.1 L8.4 9.1 Q10 10 11.6 9.1 L16.7 6.1 C18.9 4.4 20 3.1 20 0 Z',
    stroke: 'M0 0 C0 3.1 1.1 4.4 3.3 6.1 L8.4 9.1 Q10 10 11.6 9.1 L16.7 6.1 C18.9 4.4 20 3.1 20 0',
  },
};

export interface CaretProps {
  shape?: CaretShape;
  className?: string;
}

/**
 * The pointer of an overlay. `data-part` separates the fill from the hairline: the stroke path stops at the base
 * so the overlay's own border stays uninterrupted where the two meet.
 */
export function Caret({ shape = 'rounded', className }: CaretProps) {
  const geometry = GEOMETRY[shape];

  return (
    <svg
      className={className}
      data-shape={shape}
      width={geometry.width}
      height={geometry.height}
      viewBox={geometry.viewBox}
      aria-hidden='true'
      focusable='false'
    >
      <path
        d={geometry.fill}
        data-part='fill'
      />
      <path
        d={geometry.stroke}
        data-part='stroke'
        fill='none'
      />
    </svg>
  );
}
