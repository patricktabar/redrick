import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './marquee.css';

export interface MarqueeProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Seconds for one full pass. Slower for long text, faster for logos. */
  duration?: number;
  /** Stop on hover and on focus inside. On by default: a moving target is unusable. */
  pauseOnHover?: boolean;
  /** Reverse the direction. */
  reverse?: boolean;
  gap?: string;
}

/**
 * A loop of content that repeats seamlessly. The copy is duplicated once and the track translates by exactly
 * half its width — no JavaScript clock, no reflow per frame, and the seam is invisible because both halves
 * are the same content.
 *
 * Under `prefers-reduced-motion` the animation stops and the strip becomes a normal horizontal scroller:
 * motion is decoration, the content is not.
 */
const Marquee = forwardRef<HTMLDivElement, MarqueeProps>(function Marquee(
  { className, children, duration = 30, pauseOnHover = true, reverse = false, gap = 'var(--rdk-space-400)', ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-marquee')}
      className={cx('rdk-marquee', className)}
      data-pause={pauseOnHover || undefined}
      data-reverse={reverse || undefined}
      style={{ '--rdk-marquee-duration': `${duration}s`, '--rdk-marquee-gap': gap } as React.CSSProperties}
      {...props}
    >
      <div {...part('rdk-marquee__track')}>
        <div {...part('rdk-marquee__group')}>{children}</div>
        {/* The duplicate is decoration: a screen reader reading the list twice is a bug, not a feature. */}
        <div
          {...part('rdk-marquee__group')}
          aria-hidden='true'
        >
          {children}
        </div>
      </div>
    </div>
  );
});

export { Marquee };
