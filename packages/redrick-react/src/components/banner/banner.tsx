import { Button as RACButton } from 'react-aria-components';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './banner.css';

export type BannerTone = 'info' | 'success' | 'warning' | 'danger';
export type BannerEmphasis = 'soft' | 'outline';

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: BannerTone;
  emphasis?: BannerEmphasis;
  title?: ReactNode;
  action?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  icon?: ReactNode;
  children?: ReactNode;
}

const TONE_ROLE: Record<BannerTone, 'accent' | 'success' | 'warning' | 'danger'> = {
  info: 'accent',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

/**
 * In-flow, persistent message. Unlike a Toast it occupies layout, has no timer and is part of the
 * document structure — use it for state the user must read before acting.
 */
export const Banner = forwardRef<HTMLDivElement, BannerProps>(function Banner(
  {
    tone = 'info',
    emphasis = 'soft',
    title,
    action,
    dismissible = false,
    onDismiss,
    icon,
    className,
    children,
    ...props
  },
  ref,
) {
  const role = tone === 'warning' || tone === 'danger' ? 'alert' : 'status';
  return (
    <div
      ref={ref}
      role={role}
      data-tone={TONE_ROLE[tone]}
      data-emphasis={emphasis}
      className={cx('rdk-banner', `rdk-banner--${tone}`, className)}
      {...props}
    >
      {icon ? (
        <span
          className='rdk-banner__icon'
          aria-hidden='true'
        >
          {icon}
        </span>
      ) : null}
      <div className='rdk-banner__body'>
        {title ? <p className='rdk-banner__title'>{title}</p> : null}
        {children ? <div className='rdk-banner__content'>{children}</div> : null}
      </div>
      {action ? <div className='rdk-banner__action'>{action}</div> : null}
      {dismissible ? (
        <RACButton
          className='rdk-banner__dismiss'
          aria-label='Dismiss'
          onPress={onDismiss}
        >
          <svg
            viewBox='0 0 16 16'
            width='12'
            height='12'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.5'
          >
            <path
              d='M4 4l8 8M12 4l-8 8'
              strokeLinecap='round'
            />
          </svg>
        </RACButton>
      ) : null}
    </div>
  );
});
