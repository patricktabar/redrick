import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './status.css';

export const STATUS_TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] as const;
export type StatusTone = (typeof STATUS_TONES)[number];
export const STATUS_SIZES = ['sm', 'md'] as const;

export interface StatusProps extends HTMLAttributes<HTMLSpanElement> {
  /** The colour of the dot, and the meaning it carries. */
  tone?: StatusTone;
  size?: (typeof STATUS_SIZES)[number];
  /** A breathing dot, for something that is being watched right now. */
  pulse?: boolean;
  /** A label next to the dot. Text, not an icon: the dot alone is a colour. */
  label?: ReactNode;
  children?: ReactNode;
}

/**
 * A dot and a word. The word is not optional in practice: a green dot means "fine" only to someone who was
 * told so, and a status nobody can read in greyscale is a status for the design review.
 */
const Status = forwardRef<HTMLSpanElement, StatusProps>(function Status(
  { className, tone = 'neutral', size = 'md', pulse = false, label, children, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      data-rdk-part={markedName('rdk-status')}
      className={cx('rdk-status', className)}
      data-tone={tone}
      data-size={size}
      data-pulse={pulse || undefined}
      {...props}
    >
      <span
        {...part('rdk-status__dot')}
        aria-hidden='true'
      />
      <span {...part('rdk-status__label')}>{children ?? label}</span>
    </span>
  );
});

export { Status };
