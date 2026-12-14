import type { CSSProperties, SVGProps } from 'react';

export interface BeamProps extends SVGProps<SVGSVGElement> {
  /** The edge geometry, as SVG path data. Straight, curved or orthogonal — the shape is the caller's. */
  d: string;
  /** Stroke weight of the line and of the light, in px. */
  width?: number;
  /** Seconds for one pass of the light. Defaults to `--rdk-motion-loop-ambient`. */
  duration?: number;
  /** Any CSS colour. Defaults to the accent, so the light follows the theme. */
  color?: string;
}

/**
 * One edge of a diagram: the line, and a light that travels it.
 *
 * It draws a path and nothing else — where the nodes sit, how the edge is routed and when it is redrawn
 * are the engine's business (`CanvasNode` draws the node surface under the same boundary). Both strokes
 * carry `pathLength={100}`, so the dash maths runs in path units: every geometry loops at one speed, and
 * a short edge reads the same as a long one. `prefers-reduced-motion` parks the light mid-edge instead of
 * hiding it — a still diagram should still say which way the flow goes.
 *
 * Position the stage, not the beam: `.rdk-beam` fills an absolutely positioned edge layer
 * (`position: absolute; inset: 0`) and lets the path draw outside it.
 *
 * Decorative: the diagram's own text carries the meaning, so the SVG is `aria-hidden`.
 */
export function Beam({ d, width = 2, duration, color, className, style, ...props }: BeamProps) {
  return (
    <svg
      className={className ? `rdk-beam ${className}` : 'rdk-beam'}
      style={
        {
          ...style,
          '--rdk-beam-color': color,
          '--rdk-beam-duration': duration ? `${duration}s` : undefined,
        } as CSSProperties
      }
      aria-hidden='true'
      {...props}
    >
      <path
        className='rdk-beam__line'
        d={d}
        strokeWidth={width}
        pathLength={100}
      />
      <path
        className='rdk-beam__light'
        d={d}
        strokeWidth={width}
        pathLength={100}
      />
    </svg>
  );
}
