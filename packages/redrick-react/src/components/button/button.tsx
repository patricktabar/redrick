import { Button as RACButton, type ButtonProps as RACButtonProps } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import './button.css';

export type Emphasis = 'solid' | 'soft' | 'surface' | 'outline' | 'ghost';
export type Tone = 'neutral' | 'accent' | 'danger' | 'success' | 'warning';
export type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<RACButtonProps, 'children'> {
  children?: ReactNode;
  /** Loudness of the action. `variant` is accepted as an alias. */
  emphasis?: Emphasis;
  variant?: Emphasis;
  tone?: Tone;
  size?: Size;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { emphasis, variant, tone = 'accent', size = 'md', className, children, startIcon, endIcon, ...props },
  ref,
) {
  const resolved = emphasis ?? variant ?? 'solid';
  return (
    <RACButton
      ref={ref}
      data-emphasis={resolved}
      data-tone={tone}
      data-size={size}
      className={(renderProps) =>
        cx(
          'rdk-button',
          `rdk-button--${resolved}`,
          `rdk-button--${size}`,
          `rdk-button--tone-${tone}`,
          renderProps.isDisabled && 'is-disabled',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    >
      {startIcon ? (
        <span
          className='rdk-button__icon'
          aria-hidden='true'
        >
          {startIcon}
        </span>
      ) : null}
      {children}
      {endIcon ? (
        <span
          className='rdk-button__icon'
          aria-hidden='true'
        >
          {endIcon}
        </span>
      ) : null}
    </RACButton>
  );
});
