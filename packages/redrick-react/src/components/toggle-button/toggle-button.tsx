import {
  ToggleButton as RACToggleButton,
  ToggleButtonGroup as RACToggleButtonGroup,
  type ToggleButtonGroupProps,
  type ToggleButtonProps as RACToggleButtonProps,
} from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { BUTTON_EMPHASES, BUTTON_SIZES, BUTTON_TONES, type Emphasis, type Size, type Tone } from '../button/button.tsx';
import '../button/button.css';
import './toggle-button.css';

export const TOGGLE_BUTTON_EMPHASES = BUTTON_EMPHASES;
export const TOGGLE_BUTTON_SIZES = BUTTON_SIZES;
export const TOGGLE_BUTTON_TONES = BUTTON_TONES;
export const TOGGLE_BUTTON_SHAPES = ['rounded', 'pill'] as const;

export interface ToggleButtonProps extends Omit<RACToggleButtonProps, 'children'> {
  children?: ReactNode;
  emphasis?: Emphasis;
  tone?: Tone;
  size?: Size;
  startIcon?: ReactNode;
  /** Label/icon alignment inside the box: `center` (default) or `start`. */
  align?: 'start' | 'center';
}

/** A Button with `aria-pressed`; selected state switches to the soft emphasis by default. */
export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  { emphasis = 'outline', tone = 'neutral', size = 'md', align = 'center', className, children, startIcon, ...props },
  ref,
) {
  return (
    <RACToggleButton
      ref={ref}
      data-emphasis={emphasis}
      data-tone={tone}
      data-size={size}
      data-align={align}
      data-rdk-part={markedName('rdk-toggle')}
      data-rdk-focus='control'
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
          {...part('rdk-button__icon')}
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
  /**
   * `rounded` is the control ladder; `pill` rounds the track and every button inside it, so one form
   * travels through the whole group.
   */
  shape?: (typeof TOGGLE_BUTTON_SHAPES)[number];
  children?: ReactNode;
}

export const ToggleButtonGroup = forwardRef<HTMLDivElement, ToggleButtonGroupProps2>(function ToggleButtonGroup(
  { className, children, shape = 'rounded', ...props },
  ref,
) {
  return (
    <RACToggleButtonGroup
      ref={ref}
      data-rdk-part={markedName('rdk-toggle-group')}
      className={(renderProps) =>
        cx(
          'rdk-toggle-group',
          // A class, not `data-shape`: React Aria filters unknown data attributes off the group.
          shape === 'pill' && 'rdk-toggle-group--pill',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    >
      {children}
    </RACToggleButtonGroup>
  );
});
