import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import './spinner.css';

export type SpinnerVariant = 'arc' | 'dots' | 'orbit' | 'pulse';
export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Shape, and with it the meaning: `arc` for work in progress, `dots` inside a sentence, `orbit`
   * when we are waiting on something external, `pulse` for a live/reconnecting state.
   */
  variant?: SpinnerVariant;
  size?: SpinnerSize;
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
 */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { variant = 'arc', size = 'md', label, className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx('rdk-spinner', `rdk-spinner--${variant}`, className)}
      data-variant={variant}
      data-size={size}
      {...(label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
    >
      {variant === 'dots' || variant === 'orbit' || variant === 'pulse' ? (
        <span className='rdk-spinner__parts'>
          {Array.from({ length: variant === 'dots' ? DOTS : 2 }, (_, index) => (
            <span
              key={index}
              className='rdk-spinner__part'
            />
          ))}
        </span>
      ) : null}
    </span>
  );
});
