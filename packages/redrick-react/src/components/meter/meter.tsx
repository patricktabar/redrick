import { Label as RACLabel, Meter as RACMeter, type MeterProps as RACMeterProps } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './meter.css';

export const METER_SIZES = ['sm', 'md'] as const;
export const METER_TONES = ['neutral', 'accent'] as const;

export interface MeterProps extends Omit<RACMeterProps, 'children'> {
  label?: ReactNode;
  showValue?: boolean;
  size?: (typeof METER_SIZES)[number];
  /**
   * `neutral` (default) keeps a quantity a quantity: ink in range, warning low, danger high. `accent`
   * paints the in-range fill with the brand colour, which is right for a headline metric and wrong for
   * a quota — on a red theme an accent gauge reads as a warning about itself.
   */
  tone?: (typeof METER_TONES)[number];
}

/**
 * A quantity within a known range (storage used, score). Meter is not progress: it does not
 * imply completion, so it never animates towards a goal.
 */
export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter(
  { className, label, showValue = false, size = 'md', tone = 'neutral', ...props },
  ref,
) {
  return (
    <RACMeter
      ref={ref}
      data-size={size}
      data-tone={tone}
      data-rdk-part={markedName('rdk-meter')}
      className={(renderProps) => cx('rdk-meter', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    >
      {({ percentage, valueText }) => (
        <>
          <div {...part('rdk-meter__meta')}>
            {label ? <RACLabel {...part('rdk-meter__label', 'rdk-label--sm')}>{label}</RACLabel> : null}
            {showValue ? <span {...part('rdk-meter__value')}>{valueText}</span> : null}
          </div>
          <div {...part('rdk-meter__track')}>
            <div
              {...part('rdk-meter__fill')}
              data-low={percentage < 25 || undefined}
              data-high={percentage > 90 || undefined}
              style={{ inlineSize: `${percentage ?? 0}%` }}
            />
          </div>
        </>
      )}
    </RACMeter>
  );
});
