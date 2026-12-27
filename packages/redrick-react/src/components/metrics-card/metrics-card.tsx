import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './metrics-card.css';

export const METRIC_TRENDS = ['up', 'down', 'flat'] as const;
export type MetricTrend = (typeof METRIC_TRENDS)[number];
export const METRIC_DELTA_TONES = ['neutral', 'success', 'warning', 'danger'] as const;

export interface MetricDelta {
  /** The change, already formatted: `+12.4%`, `−3 deploys`. */
  value: string;
  /** Good, bad, or neither — a drop in latency is a win, and only you know which way is good. */
  tone?: (typeof METRIC_DELTA_TONES)[number];
  direction?: MetricTrend;
}

export interface MetricsCardProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  /** The number. A string, because formatting belongs to `@patricktabar/redrick-formats`. */
  value: ReactNode;
  /** The unit or qualifier, set small beside the value: `ms`, `of 1,284`, `%`. */
  unit?: ReactNode;
  delta?: MetricDelta;
  /** What the delta is measured against — `vs. last 30 days`. */
  comparison?: ReactNode;
  /** A chart, a sparkline, anything that needs the width. */
  children?: ReactNode;
}

/**
 * One number with its context. The card is not a chart with a number on top: the number is the point, the
 * delta answers "is that good", and the comparison says against what.
 */
const MetricsCard = forwardRef<HTMLDivElement, MetricsCardProps>(function MetricsCard(
  { className, label, value, unit, delta, comparison, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-metrics-card')}
      className={cx('rdk-metrics-card', className)}
      {...props}
    >
      <span {...part('rdk-metrics-card__label', 'rdk-label--md')}>{label}</span>
      <span {...part('rdk-metrics-card__value-row')}>
        <span {...part('rdk-metrics-card__value')}>{value}</span>
        {unit ? <span {...part('rdk-metrics-card__unit')}>{unit}</span> : null}
      </span>
      {delta ? (
        <span
          {...part('rdk-metrics-card__delta')}
          data-tone={delta.tone ?? 'neutral'}
          data-direction={delta.direction ?? 'flat'}
        >
          <span
            {...part('rdk-metrics-card__arrow')}
            aria-hidden='true'
          >
            {delta.direction === 'up' ? '↑' : delta.direction === 'down' ? '↓' : '→'}
          </span>
          {delta.value}
        </span>
      ) : null}
      {comparison && (
        // On its own line: two deltas of different widths would otherwise push it to two different places,
        // and a row of cards is read across.
        <span {...part('rdk-metrics-card__comparison')}>{comparison}</span>
      )}
      {children ? <div {...part('rdk-metrics-card__slot')}>{children}</div> : null}
    </div>
  );
});

export { MetricsCard };
