import { Button as RACButton } from 'react-aria-components';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './banner.css';
import { IconX } from '../../lib/icons.tsx';

export const BANNER_TONES = ['info', 'success', 'warning', 'danger'] as const;
export type BannerTone = (typeof BANNER_TONES)[number];
export const BANNER_EMPHASES = ['soft', 'outline'] as const;
export type BannerEmphasis = (typeof BANNER_EMPHASES)[number];

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: BannerTone;
  emphasis?: BannerEmphasis;
  title?: ReactNode;
  action?: ReactNode;
  dismissible?: boolean;
  /** What the close button announces. English by default. */
  labels?: { dismiss?: string };
  onDismiss?: () => void;
  icon?: ReactNode;
  children?: ReactNode;
}

const TONE_ROLE: Record<BannerTone, BannerTone> = {
  info: 'info',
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
    labels,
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
      data-rdk-part={markedName('rdk-banner')}
      className={cx('rdk-banner', `rdk-banner--${tone}`, className)}
      {...props}
    >
      {icon ? (
        <span
          {...part('rdk-banner__icon')}
          aria-hidden='true'
        >
          {icon}
        </span>
      ) : null}
      <div {...part('rdk-banner__body')}>
        {title ? <p {...part('rdk-banner__title')}>{title}</p> : null}
        {children ? <div {...part('rdk-banner__content')}>{children}</div> : null}
      </div>
      {action ? <div {...part('rdk-banner__action')}>{action}</div> : null}
      {dismissible ? (
        <RACButton
          {...part('rdk-banner__dismiss')}
          data-rdk-focus='control'
          aria-label={labels?.dismiss ?? 'Dismiss'}
          onPress={onDismiss}
        >
          <IconX />
        </RACButton>
      ) : null}
    </div>
  );
});
