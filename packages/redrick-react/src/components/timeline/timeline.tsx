import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './timeline.css';

export const TIMELINE_TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] as const;
export type TimelineTone = (typeof TIMELINE_TONES)[number];
export const TIMELINE_TIME_POSITIONS = ['left', 'inline'] as const;

export interface TimelineItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** A time, a date, a duration — the column on the left. */
  time?: ReactNode;
  /** Who or what did it. */
  actor?: ReactNode;
  tone?: TimelineTone;
  /** The last item's rail stops at the dot instead of running past it. */
  isLast?: boolean;
  /** An icon inside the dot; the dot becomes 20px to hold it. */
  icon?: ReactNode;
}

const TimelineItem = forwardRef<HTMLLIElement, TimelineItemProps>(function TimelineItem(
  { className, title, description, time, actor, tone = 'neutral', isLast = false, icon, ...props },
  ref,
) {
  return (
    <li
      ref={ref}
      data-rdk-part={markedName('rdk-timeline__item')}
      className={cx('rdk-timeline__item', className)}
      data-tone={tone}
      data-last={isLast || undefined}
      data-icon={icon ? '' : undefined}
      {...props}
    >
      {time ? <span {...part('rdk-timeline__time')}>{time}</span> : null}
      <span
        {...part('rdk-timeline__dot')}
        aria-hidden='true'
      >
        {icon}
      </span>
      <div {...part('rdk-timeline__body')}>
        <p {...part('rdk-timeline__title')}>{title}</p>
        {description ? <p {...part('rdk-timeline__description')}>{description}</p> : null}
        {actor ? <p {...part('rdk-timeline__actor')}>{actor}</p> : null}
      </div>
    </li>
  );
});

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  children: ReactNode;
  /** `left` puts the time in its own column; `inline` keeps it beside the title, for narrow panels. */
  timePosition?: (typeof TIMELINE_TIME_POSITIONS)[number];
}

/**
 * What happened, in order. An ordered list, because that is what it is: a screen reader should hear "step 2
 * of 5", not a pile of divs with a vertical line drawn next to them.
 */
const Timeline = forwardRef<HTMLOListElement, TimelineProps>(function Timeline(
  { className, children, timePosition = 'left', ...props },
  ref,
) {
  return (
    <ol
      ref={ref}
      data-rdk-part={markedName('rdk-timeline')}
      className={cx('rdk-timeline', className)}
      data-time={timePosition}
      {...props}
    >
      {children}
    </ol>
  );
});

export const TimelineList = { Root: Timeline, Item: TimelineItem };
