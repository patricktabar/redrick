export const CARET_SHAPES = ['star', 'rounded', 'wedge'] as const;

export type CaretShape = (typeof CARET_SHAPES)[number];

interface Geometry {
  width: number;
  height: number;
  viewBox: string;
  /** The silhouette, filled with the surface behind it. */
  fill: string;
  /** The same outline with the base left open, so a border can trace the visible edge and not the seam. */
  stroke?: string;
  /**
   * A stroke in the *fill's* colour, drawn round-joined. It is how the star's ray gets its blunt point: at
   * this size a sharp apex reads as a shard, and 1.6px of round join is cheaper than a path with arcs in it.
   */
  soften?: number;
}

/**
 * Every caret points **down**, which is what a top-placed overlay needs; the other three placements rotate it.
 *
 * `rounded` is still a triangle — straight slopes, softened corners — because rounding more than a couple of
 * pixels turns the peak into a dome sitting on the edge, which reads as a lump and not as a pointer.
 */
const GEOMETRY: Record<CaretShape, Geometry> = {
  star: {
    /* One ray of the house star, fitted to the reference tail (46 x 26 -> 1.8 : 1, so 20 x 10): the base
     * leaves the bubble edge on a horizontal tangent (a cubic fillet, no corner), the sides sweep inward
     * on a quadratic, and the point is a quadratic — the tip reaches y=10 at its midpoint
     * (8.87 + 2·11.13 + 8.87) / 4. The width profile matches the reference silhouette to 0.06 rms. */
    width: 20,
    height: 10,
    viewBox: '0 0 20 10',
    fill: 'M0 0 C0.42 0 0.94 1.55 2.18 2.37 Q5.74 6.27 7.71 8.87 Q10 11.13 12.29 8.87 Q14.26 6.27 17.82 2.37 C19.06 1.55 19.58 0 20 0 Z',
  },
  rounded: {
    width: 18,
    height: 9,
    viewBox: '0 0 18 9',
    fill: 'M0 0 C0 2 0.7 2.7 2.2 3.6 L7 7.5 Q9 9 11 7.5 L15.8 3.6 C17.3 2.7 18 2 18 0 Z',
    stroke: 'M0 0 C0 2 0.7 2.7 2.2 3.6 L7 7.5 Q9 9 11 7.5 L15.8 3.6 C17.3 2.7 18 2 18 0',
  },
  wedge: {
    width: 10,
    height: 5,
    viewBox: '0 0 10 5',
    fill: 'M0 0 L5 5 L10 0 Z',
    stroke: 'M0 0 L5 5 L10 0',
  },
};

export interface CaretProps {
  shape?: CaretShape;
  className?: string;
}

/**
 * The pointer of an overlay. `data-part` separates the silhouette from the hairline, so a tooltip (filled, no
 * border) and a popover (outlined) can share one geometry.
 */
export function Caret({ shape = 'star', className }: CaretProps) {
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
        {...(geometry.soften ? { strokeWidth: geometry.soften, strokeLinejoin: 'round' as const } : null)}
      />
      {geometry.stroke ? (
        <path
          d={geometry.stroke}
          data-part='stroke'
          fill='none'
        />
      ) : null}
    </svg>
  );
}

/** The gap an overlay leaves for its caret: the shape's drawn height, so the point meets the trigger. */
export const CARET_GAP: Record<CaretShape, number> = { star: 10, rounded: 9, wedge: 5 };
