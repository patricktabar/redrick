import {
  Label as RACLabel,
  ProgressBar as RACProgressBar,
  type ProgressBarProps as RACProgressBarProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './progress-bar.css';

export type ProgressTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface ProgressBarProps extends Omit<RACProgressBarProps, 'children'> {
  label?: ReactNode;
  showValue?: boolean;
  tone?: ProgressTone;
  size?: 'sm' | 'md';
}

/**
 * Determinate or indeterminate progress. The value text is generated from `value` and
 * `formatOptions`; omit `value` for an indeterminate bar.
 */
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  { className, label, showValue = false, tone = 'neutral', size = 'md', isIndeterminate, value, ...props },
  ref,
) {
  return (
    <RACProgressBar
      ref={ref}
      data-tone={tone}
      data-size={size}
      isIndeterminate={isIndeterminate ?? value === undefined}
      value={value}
      className={(renderProps) =>
        cx('rdk-progress', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          <div className='rdk-progress__meta'>
            {label ? <RACLabel className='rdk-progress__label'>{label}</RACLabel> : null}
            {showValue ? <span className='rdk-progress__value'>{valueText}</span> : null}
          </div>
          <div className='rdk-progress__track'>
            <div
              className='rdk-progress__fill'
              data-indeterminate={isIndeterminate || undefined}
              style={isIndeterminate ? undefined : { inlineSize: `${percentage ?? 0}%` }}
            />
          </div>
        </>
      )}
    </RACProgressBar>
  );
});
