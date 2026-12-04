import type { CSSProperties, ReactNode } from 'react';

export interface ActivityRingSegment {
  /** The name of the ring. Read aloud, so it has to be a name and not a key. */
  label: string;
  value: number;
  /** The goal the ring closes against. Defaults to 100, so `value` can simply be a percentage. */
  max?: number;
  /** Any CSS colour; defaults to the categorical palette in reading order. */
  color?: string;
}

export interface ActivityRingProps {
  segments: ActivityRingSegment[];
  /** Outer diameter in pixels. */
  size?: number;
  /** Stroke width in pixels. Defaults to an eighth of `size`. */
  thickness?: number;
  /**
   * `concentric` (default) draws one ring per segment, nested — the shape of a goal you are closing.
   * `donut` splits one ring into shares — the shape of a whole you are dividing.
   */
  layout?: 'concentric' | 'donut';
  /** Degrees of empty space between shares in `donut`. */
  gap?: number;
  /** Rounded stroke ends. On by default: a goal reads as a track, not as a bar chart. */
  rounded?: boolean;
  centerLabel?: ReactNode;
  centerValue?: ReactNode;
  /** Accessible name for the figure. */
  label: string;
  className?: string;
  style?: CSSProperties;
}

const TAU = Math.PI * 2;

/**
 * A ring that closes against a goal, or splits into shares.
 *
 * Drawn as SVG strokes rather than as chart-library geometry: the shape is a circle, the math is
 * `stroke-dasharray`, and a charting dependency would add a layout engine for one arc. Every colour is a
 * token, so the ring follows the theme like the rest of the page.
 *
 * The figure is `role="img"` with one composed label — a screen reader gets the values, not the geometry.
 */
export function ActivityRing({
  segments,
  size = 180,
  thickness,
  layout = 'concentric',
  gap = 2,
  rounded = true,
  centerLabel,
  centerValue,
  label,
  className,
  style,
}: ActivityRingProps) {
  const center = size / 2;
  /*
   * Rings are laid out inward from the rim, and the radius of the innermost one is not allowed to fall
   * below the hole the centre label needs. Without that floor a third ring closes into a disc — the arc
   * radius ends up smaller than its own stroke, and a circle of ink swallows the number in the middle.
   */
  const ringCount = Math.max(1, segments.length);
  const rim = center - Math.max(2, Math.round(size * 0.04));
  /*
   * The hole is a promise to the centre label, so it is budgeted first: the rings are fitted into the band
   * between the hole and the rim, and the stroke is whatever that band affords. A third ring at a fixed
   * stroke would have to overlap the number in the middle — rings step inward, the label does not move.
   */
  const holeRadius = Math.round(center * 0.42);
  const band = Math.max(6, rim - holeRadius);
  const ringGap = 0.35;
  const fitted =
    ringCount > 1 ? band / (ringCount + ringGap * (ringCount - 1)) : band;
  const strokeWidth = Math.max(2, Math.round(Math.min(thickness ?? size / 8, fitted)));
  const step = ringCount > 1 ? strokeWidth * (1 + ringGap) : 0;

  // Shares are relative to the sum, so a donut of gigabytes and a donut of files read the same way.
  const share = segments.reduce((sum, segment) => sum + Math.max(0, segment.value), 0) || 1;

  const description = segments
    .map((segment) => {
      const max = segment.max ?? 100;
      return layout === 'donut'
        ? `${segment.label} ${Math.round((segment.value / share) * 100)}%`
        : `${segment.label} ${Math.round((segment.value / max) * 100)}%`;
    })
    .join(', ');

  const rings =
    layout === 'concentric'
      ? segments.map((segment, index) => ({
          segment,
          // The first segment takes the innermost ring, as the eye reads a goal: closest first.
          radius: rim - strokeWidth / 2 - (ringCount - 1 - index) * step,
          // A goal ring is a fraction of a full turn, measured clockwise from the top.
          fraction: Math.min(1, Math.max(0, segment.value / (segment.max ?? 100))),
          offset: 0,
        }))
      : (() => {
          const radius = rim - strokeWidth / 2;
          const circumference = TAU * radius;
          let cursor = 0;
          return segments.map((segment) => {
            const fraction = Math.max(0, segment.value) / share;
            /*
             * The gap is measured in pixels on the arc, not in degrees: a round cap eats about half the
             * stroke at each end, so two degrees between shares is a gap the eye never sees. The `gap` prop
             * stays in degrees for the author, and the stroke floor wins when it is larger.
             */
            const capAllowance = Math.max(2, strokeWidth * 0.55) / circumference;
            const gapFraction = Math.min(Math.max(gap / 360, capAllowance), fraction * 0.4);
            const entry = {
              segment,
              radius,
              fraction: Math.max(0, fraction - gapFraction),
              offset: cursor,
            };
            cursor += fraction;
            return entry;
          });
        })();

  return (
    <figure
      className={className ? `rdk-activity-ring ${className}` : 'rdk-activity-ring'}
      style={{ ...style, inlineSize: size, blockSize: size }}
      role='img'
      aria-label={`${label}: ${description}`}
    >
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden='true' focusable='false'>
        {rings.map((ring, index) => {
          const circumference = TAU * ring.radius;
          const color = ring.segment.color ?? `var(--rdk-chart-${(index % 8) + 1})`;
          return (
            <g key={`${ring.segment.label}-${index}`} transform={`rotate(-90 ${center} ${center})`}>
              <circle
                className='rdk-activity-ring__track'
                cx={center}
                cy={center}
                r={ring.radius}
                fill='none'
                strokeWidth={strokeWidth}
                strokeDasharray={layout === 'donut' ? `${circumference} ${circumference}` : undefined}
              />
              <circle
                className='rdk-activity-ring__value'
                cx={center}
                cy={center}
                r={ring.radius}
                fill='none'
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinecap={rounded ? 'round' : 'butt'}
                strokeDasharray={`${ring.fraction * circumference} ${circumference}`}
                /* The offset belongs on the arc, not on its track: on the track it moves a full circle by a
                   fraction of itself and changes nothing, while every share starts at twelve o'clock. */
                strokeDashoffset={layout === 'donut' ? -ring.offset * circumference : undefined}
              />
            </g>
          );
        })}
      </svg>
      {centerValue || centerLabel ? (
        <figcaption className='rdk-activity-ring__center'>
          {centerValue ? <span className='rdk-activity-ring__value-text'>{centerValue}</span> : null}
          {centerLabel ? <span className='rdk-activity-ring__label'>{centerLabel}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
