import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './badge.css';

export const BADGE_TONES = ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] as const;
export type BadgeTone = (typeof BADGE_TONES)[number];
export const BADGE_EMPHASES = ['subtle', 'solid', 'outline', 'surface'] as const;
export type BadgeEmphasis = (typeof BADGE_EMPHASES)[number];
export const BADGE_SIZES = ['2xs', 'xs', 'sm'] as const;
export type BadgeSize = (typeof BADGE_SIZES)[number];

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: BadgeTone;
  /**
   * `subtle` (default) for a quiet label, `solid` for one that has to be found, `outline` beside text,
   * `surface` when the badge has to sit on a busy background: the tone's edge and ink on the page's own
   * surface, so it reads as a chip lifted out of the row instead of another coloured pill.
   */
  emphasis?: BadgeEmphasis;
  size?: BadgeSize;
  /** A count or an icon after the label: `v2`, `12`. */
  suffix?: ReactNode;
  /** A leading decorative icon. The label carries the meaning. */
  icon?: ReactNode;
  /** A tone-coloured status dot before the label, for a state read at a glance. Ignored when `icon` is set. */
  dot?: boolean;
}

/**
 * A small, non-interactive label: a model name, a tool count, a file status, a version.
 *
 * It is not a `Status` (dot + word, for a state that changes) and not a `Tag` (removable, for user data).
 * A badge is a fact about a thing, and it never does anything when clicked.
 */
export function Badge({
  children,
  tone = 'neutral',
  emphasis = 'subtle',
  size = 'sm',
  suffix,
  icon,
  dot = false,
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      data-rdk-part={markedName('rdk-badge')}
      className={cx('rdk-badge', className)}
      data-tone={tone}
      data-emphasis={emphasis}
      data-size={size}
      {...props}
    >
      {icon ? (
        <span
          {...part('rdk-badge__icon')}
          aria-hidden='true'
        >
          {icon}
        </span>
      ) : dot ? (
        <span
          {...part('rdk-badge__dot')}
          aria-hidden='true'
        />
      ) : null}
      <span {...part('rdk-badge__label')}>{children}</span>
      {suffix ? <span {...part('rdk-badge__suffix')}>{suffix}</span> : null}
    </span>
  );
}