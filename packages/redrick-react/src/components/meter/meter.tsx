import { Label as RACLabel, Meter as RACMeter, type MeterProps as RACMeterProps } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './meter.css';

export interface MeterProps extends Omit<RACMeterProps, 'children'> {
  label?: ReactNode;
  showValue?: boolean;
  size?: 'sm' | 'md';
}

/**
 * A quantity within a known range (storage used, score). Meter is not progress: it does not
 * imply completion, so it never animates towards a goal.
 */
export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter(
  { className, label, showValue = false, size = 'md', ...props },
  ref,
) {
  return (
    <RACMeter
      ref={ref}
      data-size={size}
      className={(renderProps) => cx('rdk-meter', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    >
      {({ percentage, valueText }) => (
        <>
          <div className='rdk-meter__meta'>
            {label ? <RACLabel className='rdk-meter__label'>{label}</RACLabel> : null}
            {showValue ? <span className='rdk-meter__value'>{valueText}</span> : null}
          </div>
          <div className='rdk-meter__track'>
            <div
              className='rdk-meter__fill'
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
