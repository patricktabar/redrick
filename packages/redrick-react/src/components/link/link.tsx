import { Link as RACLink, type LinkProps as RACLinkProps } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import type { Emphasis, Tone } from '../button/button.tsx';
import './link.css';

export type LinkEmphasis = Emphasis | 'inline';

export interface LinkProps extends Omit<RACLinkProps, 'children'> {
  children?: ReactNode;
  /** `inline` is body text with an underline affordance; the rest mirror Button. */
  emphasis?: LinkEmphasis;
  tone?: Tone;
  size?: 'sm' | 'md' | 'lg';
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
          className='rdk-link__icon'
          aria-hidden='true'
        >
          {startIcon}
        </span>
      ) : null}
      {children}
      {endIcon ? (
        <span
          className='rdk-link__icon'
          aria-hidden='true'
        >
          {endIcon}
        </span>
      ) : null}
    </RACLink>
  );
});
