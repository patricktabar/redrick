import {
  Label as RACLabel,
  ProgressBar as RACProgressBar,
  type ProgressBarProps as RACProgressBarProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './progress-bar.css';

export const PROGRESS_TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] as const;
export type ProgressTone = (typeof PROGRESS_TONES)[number];
export const PROGRESS_SIZES = ['sm', 'md'] as const;

export interface ProgressBarProps extends Omit<RACProgressBarProps, 'children'> {
  label?: ReactNode;
  showValue?: boolean;
  tone?: ProgressTone;
  size?: (typeof PROGRESS_SIZES)[number];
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
      data-rdk-part={markedName('rdk-progress')}
      className={(renderProps) =>
        cx('rdk-progress', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          <div {...part('rdk-progress__meta')}>
            {label ? <RACLabel {...part('rdk-progress__label', 'rdk-label--sm')}>{label}</RACLabel> : null}
            {showValue ? <span {...part('rdk-progress__value')}>{valueText}</span> : null}
          </div>
          <div {...part('rdk-progress__track')}>
            <div
              {...part('rdk-progress__fill')}
              data-indeterminate={isIndeterminate || undefined}
              style={isIndeterminate ? undefined : { inlineSize: `${percentage ?? 0}%` }}
            />
          </div>
        </>
      )}
    </RACProgressBar>
  );
});
