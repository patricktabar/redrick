import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './info-state.css';

export const INFO_STATE_TONES = [
  'neutral',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
  /** «Non ancora»: present and announced, visibly not actionable yet. A state, not a semantic tone. */
  'pending',
] as const;
export type InfoStateTone = (typeof INFO_STATE_TONES)[number];
export const INFO_STATE_SIZES = ['sm', 'md'] as const;

export interface InfoStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The mark above the title: an icon, or an illustration when the screen has room for one. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons. One primary at most — a state offers the way out, not a menu. */
  actions?: ReactNode;
  tone?: InfoStateTone;
  size?: (typeof INFO_STATE_SIZES)[number];
}

/**
 * The screen's answer when there is nothing to show: empty, broken, or waiting. It is one component because
 * the three are the same layout, and three implementations drift into three different vertical rhythms.
 */
const InfoState = forwardRef<HTMLDivElement, InfoStateProps>(function InfoState(
  { className, icon, title, description, actions, tone = 'neutral', size = 'md', ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-info-state')}
      className={cx('rdk-info-state', className)}
      data-tone={tone}
      data-size={size}
      {...props}
    >
      {icon ? (
        <span
          {...part('rdk-info-state__icon')}
          aria-hidden='true'
        >
          {icon}
        </span>
      ) : null}
      <p {...part('rdk-info-state__title')}>{title}</p>
      {description ? <p {...part('rdk-info-state__description')}>{description}</p> : null}
      {actions ? <div {...part('rdk-info-state__actions')}>{actions}</div> : null}
    </div>
  );
});

export { InfoState };
