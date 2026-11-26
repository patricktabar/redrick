import {
  ToggleButton as RACToggleButton,
  ToggleButtonGroup as RACToggleButtonGroup,
  type ToggleButtonGroupProps,
  type ToggleButtonProps as RACToggleButtonProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import type { Emphasis, Size, Tone } from '../button/button.tsx';
import '../button/button.css';
import './toggle-button.css';

export interface ToggleButtonProps extends Omit<RACToggleButtonProps, 'children'> {
  children?: ReactNode;
  emphasis?: Emphasis;
  tone?: Tone;
  size?: Size;
  startIcon?: ReactNode;
}

/** A Button with `aria-pressed`; selected state switches to the soft emphasis by default. */
export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  { emphasis = 'outline', tone = 'neutral', size = 'md', className, children, startIcon, ...props },
  ref,
) {
  return (
    <RACToggleButton
      ref={ref}
      data-emphasis={emphasis}
      data-tone={tone}
      data-size={size}
      className={(renderProps) =>
        cx(
          'rdk-button',
          'rdk-toggle',
          `rdk-button--${emphasis}`,
          `rdk-button--${size}`,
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
    </RACToggleButton>
  );
});

export interface ToggleButtonGroupProps2 extends ToggleButtonGroupProps {
  children?: ReactNode;
}

export const ToggleButtonGroup = forwardRef<HTMLDivElement, ToggleButtonGroupProps2>(function ToggleButtonGroup(
  { className, children, ...props },
  ref,
) {
  return (
    <RACToggleButtonGroup
      ref={ref}
      className={(renderProps) =>
        cx('rdk-toggle-group', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {children}
    </RACToggleButtonGroup>
  );
});
