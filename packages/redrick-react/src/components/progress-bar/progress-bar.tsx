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
export const PROGRESS_SIZES = ['xs', 'sm', 'md', 'lg'] as const;
export const PROGRESS_SHAPES = ['linear', 'circular'] as const;
export type ProgressShape = (typeof PROGRESS_SHAPES)[number];

export interface ProgressBarProps extends Omit<RACProgressBarProps, 'children'> {
  label?: ReactNode;
  showValue?: boolean;
  tone?: ProgressTone;
  size?: (typeof PROGRESS_SIZES)[number];
  /** `linear` draws the bar; `circular` draws a ring. Defaults to `linear`. */
  shape?: ProgressShape;
}

/** Ring radius in the 100 × 100 viewBox; the stroke is non-scaling so the token stays in px. */
const RING_RADIUS = 42;
/** `pathLength` normalises the circle to 100, so a percentage is also the dash offset. */
const RING_PATH_LENGTH = 100;

/**
 * Determinate or indeterminate progress. The value text is generated from `value` and
 * `formatOptions`; omit `value` for an indeterminate bar. `shape="circular"` draws a ring and
 * places the optional value inside it.
 */
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  {
    className,
    label,
    showValue = false,
    tone = 'neutral',
    size = 'md',
    shape = 'linear',
    isIndeterminate,
    value,
    ...props
  },
  ref,
) {
  return (
    <RACProgressBar
      ref={ref}
      data-tone={tone}
      data-size={size}
      data-shape={shape}
      isIndeterminate={isIndeterminate ?? value === undefined}
      value={value}
      data-rdk-part={markedName('rdk-progress')}
      className={(renderProps) =>
        cx('rdk-progress', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {({ percentage, valueText, isIndeterminate }) =>
        shape === 'circular' ? (
          <>
            {label ? (
              <div {...part('rdk-progress__meta')}>
                <RACLabel {...part('rdk-progress__label', 'rdk-label--sm')}>{label}</RACLabel>
              </div>
            ) : null}
            <div {...part('rdk-progress__ring')}>
              <svg
                {...part('rdk-progress__ring-svg')}
                viewBox='0 0 100 100'
                aria-hidden='true'
                focusable='false'
              >
                <circle
                  {...part('rdk-progress__ring-track')}
                  cx='50'
                  cy='50'
                  r={RING_RADIUS}
                  pathLength={RING_PATH_LENGTH}
                  transform='rotate(-90 50 50)'
                />
                <circle
                  {...part('rdk-progress__ring-fill')}
                  cx='50'
                  cy='50'
                  r={RING_RADIUS}
                  pathLength={RING_PATH_LENGTH}
                  transform='rotate(-90 50 50)'
                  data-indeterminate={isIndeterminate || undefined}
                  {...(isIndeterminate
                    ? {}
                    : {
                        strokeDasharray: RING_PATH_LENGTH,
                        strokeDashoffset: RING_PATH_LENGTH - (percentage ?? 0),
                      })}
                />
              </svg>
              {showValue && !isIndeterminate ? (
                <span {...part('rdk-progress__value', 'rdk-progress__value--ring')}>{valueText}</span>
              ) : null}
            </div>
          </>
        ) : (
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
        )
      }
    </RACProgressBar>
  );
});
