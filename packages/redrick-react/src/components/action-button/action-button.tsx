import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import { Button, type ButtonProps } from '../button/button.tsx';
import './action-button.css';

export const ACTION_BUTTON_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
export type ActionButtonSize = (typeof ACTION_BUTTON_SIZES)[number];
export const ACTION_BUTTON_EMPHASES = ['ghost', 'outline', 'solid'] as const;
export const ACTION_BUTTON_TONES = ['neutral', 'accent', 'danger'] as const;

/**
 * Where a floating ActionButton sits. Logical corners, so an Arabic page mirrors the placement without a
 * second value: `end` is the trailing corner in the writing direction, not the right one.
 */
export const ACTION_BUTTON_POSITIONS = ['bottom-end', 'bottom-start', 'top-end', 'top-start'] as const;
export type ActionButtonPosition = (typeof ACTION_BUTTON_POSITIONS)[number];

/**
 * The gap from the viewport edge, named in spacing-scale steps — `400` is the default 16px. Degrees of the
 * same scale as everything else, so a denser theme moves the button with the rest of the page.
 */
export const ACTION_BUTTON_OFFSETS = ['0', '100', '200', '300', '400', '600', '800'] as const;
export type ActionButtonOffset = (typeof ACTION_BUTTON_OFFSETS)[number];

export interface ActionButtonProps extends Omit<ButtonProps, 'children' | 'size' | 'tone' | 'emphasis'> {
  /** The accessible name. Required: an icon-only control without one is a button that says "button". */
  label: string;
  icon: ReactNode;
  size?: ActionButtonSize;
  /**
   * `ghost` (default) is quiet until hovered; `outline` draws the edge, for a single action in a row;
   * `solid` is the filled one, which is what a floating button usually is — the page's one primary action.
   */
  emphasis?: (typeof ACTION_BUTTON_EMPHASES)[number];
  tone?: (typeof ACTION_BUTTON_TONES)[number];
  /**
   * Pins the button to a viewport corner. Omit it and you get the plain ActionButton: in flow,
   * `position: static`, no inset, no stacking context. Floating is a mode of this button, not a second
   * component — the element, the padding and the hit area are otherwise the same.
   */
  position?: ActionButtonPosition;
  /** Distance from the corner, in spacing-scale steps. Ignored unless `position` is set. */
  offset?: ActionButtonOffset;
  /**
   * Renders `label` next to the icon as a pill. Collapses back to the square below 640px: a pill with four
   * characters in it is a circle that lies about its width.
   */
  extended?: boolean;
  /** Extra classes, merged after the component's own. */
  className?: string;
}

/**
 * An icon-only action for dense places: a table row, a card corner, a toolbar.
 *
 * It is a `Button` with a square body and no visible label — not a new interactive primitive. The label is
 * still required, because the icon is a picture and the name is the control.
 *
 * Set `position` and the same button floats: `position: fixed` in a corner, `offset` from the spacing scale,
 * the platform's safe-area inset added on top. It stays put while the page scrolls — that is the convention,
 * and hiding on scroll-down breaks muscle memory in both directions.
 */
export const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(function ActionButton(
  {
    label,
    icon,
    size = 'md',
    emphasis = 'ghost',
    tone = 'neutral',
    position,
    offset = '400',
    extended = false,
    className,
    ...props
  },
  ref,
) {
  return (
    <Button
      ref={ref}
      data-rdk-part={markedName('rdk-action-button')}
      className={cx('rdk-action-button', className)}
      data-size={size}
      data-tone={tone}
      data-position={position}
      // Only the floating mode carries a corner gap; the plain button must not grow an attribute.
      data-offset={position ? offset : undefined}
      data-extended={extended ? 'true' : undefined}
      emphasis={emphasis}
      size={size}
      aria-label={label}
      /*
       * The square is icon-only and says so, so the button routes the icon into its icon slot instead of its label
       * box. The label box carries the control's line-height and an inline SVG sits on that baseline, which draws the
       * glyph 4.7–6.9px above the centre of the square (#366). The slot has `line-height: 0` and a block SVG for
       * exactly this case. `extended` is the pill, which has real text and its icon in the leading slot.
       */
      isIconOnly={!extended}
      // The pill moves the icon into the button's leading slot and the text into its label. The square keeps
      // the icon as the only child, which is the markup this component has always rendered.
      startIcon={extended ? icon : undefined}
      {...props}
    >
      {extended ? label : icon}
    </Button>
  );
});

export interface ActionButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Accessible name for the group, when it needs one — a row of unlabelled icons benefits from it. */
  label?: string;
  shape?: 'rounded' | 'pill';
}

/** A row of ActionButtons sharing one edge: the actions belong to the same object. */
export const ActionButtonGroup = forwardRef<HTMLDivElement, ActionButtonGroupProps>(function ActionButtonGroup(
  { className, children, label, shape = 'rounded', ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-action-group')}
      className={cx('rdk-action-group', className, shape === 'pill' && 'rdk-action-group--pill')}
      role='group'
      aria-label={label}
      {...props}
    >
      {children}
    </div>
  );
});
