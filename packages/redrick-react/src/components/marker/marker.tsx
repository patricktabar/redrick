import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './marker.css';

export interface MarkerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** `separator` draws a rule on both sides; `label` sits alone, left aligned, with no rule. */
  variant?: 'separator' | 'label';
  /** A small glyph before the label. */
  icon?: ReactNode;
  /** Something to do with this point in the flow — "Restore", "Jump here". */
  action?: ReactNode;
}

/**
 * A labelled point between two things: a checkpoint after a turn, a date between messages, a boundary
 * between two runs of work.
 *
 * The rules are drawn in CSS and hidden from assistive technology, so a screen reader reads the label where
 * it sits between the two items and never hears "horizontal separator".
 */
export function Marker({ children, variant = 'separator', icon, action, className, ...props }: MarkerProps) {
  return (
    <div
      data-rdk-part={markedName('rdk-marker')}
      className={cx('rdk-marker', className)}
      data-variant={variant}
      {...props}
    >
      {variant === 'separator' ? (
        <span
          {...part('rdk-marker__rule')}
          aria-hidden='true'
        />
      ) : null}
      <span {...part('rdk-marker__content')}>
        {icon ? (
          <span
            {...part('rdk-marker__icon')}
            aria-hidden='true'
          >
            {icon}
          </span>
        ) : null}
        <span {...part('rdk-marker__label', 'rdk-label--sm')}>{children}</span>
        {action ? <span {...part('rdk-marker__action')}>{action}</span> : null}
      </span>
      {variant === 'separator' ? (
        <span
          {...part('rdk-marker__rule')}
          aria-hidden='true'
        />
      ) : null}
    </div>
  );
}
