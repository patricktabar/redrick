import { Link as RACLink, type LinkProps as RACLinkProps } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { BUTTON_EMPHASES, BUTTON_TONES, type Tone } from '../button/button.tsx';
import './link.css';

export const LINK_EMPHASES = ['inline', ...BUTTON_EMPHASES] as const;
export type LinkEmphasis = (typeof LINK_EMPHASES)[number];
export const LINK_SIZES = ['sm', 'md', 'lg'] as const;
export const LINK_TONES = BUTTON_TONES;

export interface LinkProps extends Omit<RACLinkProps, 'children'> {
  children?: ReactNode;
  /** `inline` is body text with an underline affordance; the rest mirror Button. */
  emphasis?: LinkEmphasis;
  tone?: Tone;
  size?: (typeof LINK_SIZES)[number];
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { emphasis = 'inline', tone = 'accent', size = 'md', className, children, startIcon, endIcon, ...props },
  ref,
) {
  return (
    <RACLink
      ref={ref}
      data-emphasis={emphasis}
      data-tone={tone}
      data-size={size}
      data-rdk-part={markedName('rdk-link')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx(
          'rdk-link',
          `rdk-link--${emphasis}`,
          `rdk-link--${size}`,
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    >
      {startIcon ? (
        <span
          {...part('rdk-link__icon')}
          aria-hidden='true'
        >
          {startIcon}
        </span>
      ) : null}
      {children}
      {endIcon ? (
        <span
          {...part('rdk-link__icon')}
          aria-hidden='true'
        >
          {endIcon}
        </span>
      ) : null}
    </RACLink>
  );
});
