import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { Button } from '../button/button.tsx';
import './action-button.css';

export interface ActionButtonProps {
  /** The accessible name. Required: an icon-only control without one is a button that says "button". */
  label: string;
  icon: ReactNode;
  onPress?: () => void;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** `ghost` (default) is quiet until hovered; `outline` draws the edge, for a single action in a row. */
  emphasis?: 'ghost' | 'outline';
  tone?: 'neutral' | 'accent' | 'danger';
  isDisabled?: boolean;
  className?: string;
}

/**
 * An icon-only action for dense places: a table row, a card corner, a toolbar.
 *
 * It is a `Button` with a square body and no visible label — not a new interactive primitive. The label is
 * still required, because the icon is a picture and the name is the control.
 */
export const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(function ActionButton(
  { label, icon, onPress, size = 'md', emphasis = 'ghost', tone = 'neutral', isDisabled, className },
  ref,
) {
  return (
    <Button
      ref={ref}
      className={cx('rdk-action-button', className)}
      data-size={size}
      data-tone={tone}
      emphasis={emphasis}
      size={size}
      isDisabled={isDisabled}
      aria-label={label}
      onPress={onPress}
    >
      {icon}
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
export const ActionButtonGroup = forwardRef<HTMLDivElement, ActionButtonGroupProps>(
  function ActionButtonGroup({ className, children, label, shape = 'rounded', ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cx('rdk-action-group', className, shape === 'pill' && 'rdk-action-group--pill')}
        role='group'
        aria-label={label}
        {...props}
      >
        {children}
      </div>
    );
  },
);
