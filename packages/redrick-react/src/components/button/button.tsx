import { Button as RACButton, type ButtonProps as RACButtonProps } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { Spinner } from '../spinner/spinner.tsx';
import { cx } from '../../lib/cx.ts';
import './button.css';

export const BUTTON_EMPHASES = ['solid', 'soft', 'surface', 'outline', 'ghost', 'gradient'] as const;
export type Emphasis = (typeof BUTTON_EMPHASES)[number];
export const BUTTON_TONES = ['neutral', 'accent', 'danger', 'success', 'warning'] as const;
export type Tone = (typeof BUTTON_TONES)[number];
/** The control ladder: 24 / 28 / 32 / 40 / 48. `md` is the default. */
export const BUTTON_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type Size = (typeof BUTTON_SIZES)[number];
export const BUTTON_SHAPES = ['square', 'circle'] as const;

export interface ButtonProps extends Omit<RACButtonProps, 'children'> {
  children?: ReactNode;
  /** Loudness of the action. `variant` is accepted as an alias. */
  emphasis?: Emphasis;
  variant?: Emphasis;
  tone?: Tone;
  size?: Size;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  /**
   * A square as wide as it is tall, for a single icon. The label has to come from `aria-label`:
   * a button with no text and no name is a button a screen reader announces as "button".
   */
  isIconOnly?: boolean;
  /** Corner treatment of an icon-only button. `square` follows the control ladder, `circle` is round. */
  shape?: (typeof BUTTON_SHAPES)[number];
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    emphasis,
    variant,
    tone = 'accent',
    size = 'md',
    className,
    children,
    startIcon,
    endIcon,
    isPending,
    isIconOnly = false,
    shape = 'square',
    ...props
  },
  ref,
) {
  const resolved = emphasis ?? variant ?? 'solid';
  return (
    <RACButton
      ref={ref}
      isPending={isPending}
      data-emphasis={resolved}
      // A gradient fill is a surface, not a state: it takes the tone's two ramp stops from the
      // shared utility, so a theme that moves the accent moves the button with it.
      data-rdk-gradient={resolved === 'gradient' ? tone : undefined}
      // A filled button carries the material; ghost and outline sit on the page and would show a
      // stray gradient through their transparent fill. A saturated tone needs the stronger recipe:
      // 5% ink is invisible on a mid-luminance accent.
      data-rdk-sheen={
        resolved === 'gradient'
          ? undefined
          : resolved === 'solid' || resolved === 'soft'
            ? tone === 'neutral'
              ? 'true'
              : 'accent'
            : undefined
      }
      data-tone={tone}
      data-size={size}
      data-icon-only={isIconOnly ? 'true' : undefined}
      data-shape={isIconOnly ? shape : undefined}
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
      {/* Pending replaces the visible content with the spinner and keeps the label in the DOM as a
          measuring stick: the button must not change width while it works. */}
      <span
        className='rdk-button__content'
        data-hidden={isPending ? 'true' : undefined}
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
      </span>
      {isPending ? (
        <Spinner
          className='rdk-button__spinner'
          size='sm'
        />
      ) : null}
    </RACButton>
  );
});
