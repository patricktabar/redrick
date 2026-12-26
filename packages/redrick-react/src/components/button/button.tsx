import { Button as RACButton, type ButtonProps as RACButtonProps } from 'react-aria-components';
import { forwardRef, type ReactNode } from 'react';
import { Spinner } from '../spinner/spinner.tsx';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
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
  /**
   * Keep a disabled button in the tab order, so it can be focused and say why it is disabled.
   *
   * A native `disabled` button cannot be reached by keyboard or screen reader at all, so a tooltip, a hint
   * or an `aria-describedby` explaining the reason never reaches anyone (WCAG 3.3.1). With this on, the button
   * renders `aria-disabled` instead of the attribute and simply does not fire `onPress`.
   */
  isFocusableWhenDisabled?: boolean;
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
    isDisabled,
    isFocusableWhenDisabled = false,
    onPress,
    ...props
  },
  ref,
) {
  const resolved = emphasis ?? variant ?? 'solid';
  /* An unreachable control cannot explain itself: `aria-disabled` keeps it focusable, and dropping `onPress`
   * is what makes it inert — the native `disabled` attribute would have done both at once. */
  const softDisabled = Boolean(isDisabled && isFocusableWhenDisabled);
  return (
    <RACButton
      ref={ref}
      isPending={isPending}
      isDisabled={softDisabled ? undefined : isDisabled}
      aria-disabled={softDisabled ? true : undefined}
      data-disabled={softDisabled ? '' : undefined}
      onPress={softDisabled ? undefined : onPress}
      data-emphasis={resolved}
      // A gradient fill is a surface, not a state: the button takes the tone's ramp 10 -> 11 from
      // data-tone, so a theme that moves the ramp moves the button with it. It must not set
      // data-rdk-gradient — that attribute is the decorative wash (accent | aurora | mesh | scrim),
      // and `accent` used to match both rules.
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
      data-rdk-part={markedName('rdk-button')}
      data-rdk-focus='control'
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
          (renderProps.isDisabled || softDisabled) && 'is-disabled',
          typeof className === 'function' ? className(renderProps) : className,
        )
      }
      {...props}
    >
      {/* Pending replaces the visible content with the spinner and keeps the label in the DOM as a
          measuring stick: the button must not change width while it works. */}
      <span
        {...part('rdk-button__content')}
        data-hidden={isPending ? 'true' : undefined}
      >
        {startIcon ? (
          <span
            {...part('rdk-button__icon')}
            aria-hidden='true'
          >
            {startIcon}
          </span>
        ) : null}
        {/* The label is its own box so it can be the part that truncates: a text node in a flex container is an
            anonymous item with no style of its own, so `text-overflow` never reaches it. */}
        {isIconOnly ? (
          /*
           * An icon-only button puts its icon in the icon slot, not the label box. The label box carries the control's
           * line-height, and an inline SVG sits on that line's baseline — 2px above the centre the square is drawn
           * around, which is visible at 28px and is what "the icon looks off" was. A span is used rather than `startIcon`
           * so the icon is still `children`, and `aria-label` keeps naming the button.
           */
          <span {...part('rdk-button__icon')}>{children}</span>
        ) : (
          <>
            <span {...part('rdk-button__label')}>{children}</span>
          </>
        )}
        {endIcon ? (
          <span
            {...part('rdk-button__icon')}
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
