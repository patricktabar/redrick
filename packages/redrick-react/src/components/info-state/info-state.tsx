import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './info-state.css';

export type InfoStateTone =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  /** «Non ancora»: present and announced, visibly not actionable yet. A state, not a semantic tone. */
  | 'pending';

export interface InfoStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The mark above the title: an icon, or an illustration when the screen has room for one. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons. One primary at most — a state offers the way out, not a menu. */
  actions?: ReactNode;
  tone?: InfoStateTone;
  size?: 'sm' | 'md';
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
      className={cx('rdk-info-state', className)}
      data-tone={tone}
      data-size={size}
      {...props}
    >
      {icon ? (
        <span
          className='rdk-info-state__icon'
          aria-hidden='true'
        >
          {icon}
        </span>
      ) : null}
      <p className='rdk-info-state__title'>{title}</p>
      {description ? <p className='rdk-info-state__description'>{description}</p> : null}
      {actions ? <div className='rdk-info-state__actions'>{actions}</div> : null}
    </div>
  );
});

export { InfoState };
