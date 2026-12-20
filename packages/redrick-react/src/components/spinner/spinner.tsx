import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './spinner.css';

export const SPINNER_VARIANTS = ['arc', 'dots', 'comet', 'pulse'] as const;
export type SpinnerVariant = (typeof SPINNER_VARIANTS)[number];
export const SPINNER_SIZES = ['sm', 'md', 'lg'] as const;
export type SpinnerSize = (typeof SPINNER_SIZES)[number];
export const SPINNER_TONES = ['mono', 'duo'] as const;
export type SpinnerTone = (typeof SPINNER_TONES)[number];

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Shape, and with it the meaning: `arc` for work in progress, `dots` inside a sentence, `comet` when
   * we are waiting on something external, `pulse` for a live/reconnecting state.
   */
  variant?: SpinnerVariant;
  size?: SpinnerSize;
  /**
   * `mono` draws one ink; `duo` adds a second tone for the parts that are not the signal — a fading
   * tail, a track, the dots that are waiting their turn. The second tone defaults to 32% of the
   * current colour, so it follows the control's ink and therefore the colour mode.
   */
  tone?: SpinnerTone;
  /**
   * Accessible name. Leave it out inside a button or a field, where the surrounding control already
   * says what is happening: the spinner is then hidden from the accessibility tree.
   */
  label?: string;
}

const DOTS = 3;

/**
 * A loader is a keyframe with a shape. The animation lives in the motion contract (`styles/motion.css`),
 * so it stops under reduced motion and every loader inherits the same durations.
 *
 * `pulse` is the only variant with a core: a dot the rings travel out from. It is a real element rather
 * than a pseudo-element so it can be centred as a grid item, and measured.
 */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { variant = 'arc', size = 'md', tone = 'mono', label, className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      data-rdk-part={markedName('rdk-spinner')}
      className={cx('rdk-spinner', `rdk-spinner--${variant}`, className)}
      data-variant={variant}
      data-size={size}
      data-tone={tone}
      {...(label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
    >
      {variant === 'pulse' ? <span {...part('rdk-spinner__core')} /> : null}
      {variant === 'dots' || variant === 'pulse' ? (
        <span {...part('rdk-spinner__parts')}>
          {Array.from({ length: variant === 'dots' ? DOTS : 2 }, (_, index) => (
            <span
              key={index}
              {...part('rdk-spinner__part')}
            />
          ))}
        </span>
      ) : null}
    </span>
  );
});
