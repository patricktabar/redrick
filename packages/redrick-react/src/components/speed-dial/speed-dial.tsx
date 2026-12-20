import { forwardRef, useEffect, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconPlus } from '../../lib/icons.tsx';
import {
  ActionButton,
  type ActionButtonOffset,
  type ActionButtonPosition,
  type ActionButtonSize,
} from '../action-button/action-button.tsx';
import { Menu } from '../menu/menu.tsx';
import './speed-dial.css';

/** Beyond four, it is a menu — and a menu with a button on top of it is a menu with extra steps. */
export const SPEED_DIAL_MAX_ACTIONS = 4;

export interface SpeedDialAction {
  id: string;
  /** The row's text: a speed dial of four unlabelled icons is a guessing game. */
  label: string;
  icon: ReactNode;
  onAction?: () => void;
  isDisabled?: boolean;
}

export interface SpeedDialProps {
  /** The trigger's accessible name and the menu's label. "More actions", "Create", "Share". */
  label: string;
  /** At most `SPEED_DIAL_MAX_ACTIONS`. The rows render in the order given. */
  actions: readonly SpeedDialAction[];
  /** The trigger's icon. Defaults to a plus: a dial is an offer to add something. */
  icon?: ReactNode;
  position?: ActionButtonPosition;
  offset?: ActionButtonOffset;
  size?: ActionButtonSize;
  tone?: 'neutral' | 'accent' | 'danger';
  emphasis?: 'ghost' | 'outline' | 'solid';
  isDisabled?: boolean;
  className?: string;
  /** Called with the action's id when the menu closes on a choice. */
  onAction?: (id: string) => void;
}

const isProduction = () =>
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV === 'production';

/**
 * Where the stack opens, as a React Aria placement: a FAB in a bottom corner opens upwards, one at the top
 * opens downwards. Both align to the trigger's inline end, so the panel shares the corner with the button.
 * React Aria flips the axis when there is no room, which is the case the issue calls out.
 */
const placementFor = (position: ActionButtonPosition) =>
  position.startsWith('bottom') ? ('top end' as const) : ('bottom end' as const);

/**
 * A floating ActionButton and a short menu over it.
 *
 * It is composition, not a new primitive: `ActionButton position=…` is the trigger, `Menu` is the stack. This
 * wrapper owns the open state, the placement and the four-action rule — nothing else. The menu inherits its
 * keyboard behaviour from React Aria (Enter/Space and the down arrow open, arrows move, Escape closes and
 * returns focus to the trigger), and the popover is non-modal: the page behind it still scrolls, the dial does
 * not take the tab order hostage.
 */
export const SpeedDial = forwardRef<HTMLButtonElement, SpeedDialProps>(function SpeedDial(
  {
    label,
    actions,
    icon = <IconPlus />,
    position = 'bottom-end',
    offset,
    size,
    // A dial is the page's primary action, so the trigger defaults to the accent fill — a ghost FAB is a
    // button that argues it is not the primary action. The plain ActionButton keeps its quiet neutral default.
    tone = 'accent',
    emphasis = 'solid',
    isDisabled,
    className,
    onAction,
  },
  ref,
) {
  /*
   * A warning, not a clamp: silently dropping the fifth action is worse than saying so, and throwing in
   * development takes down a page over a design rule.
   */
  useEffect(() => {
    if (actions.length > SPEED_DIAL_MAX_ACTIONS && !isProduction()) {
      console.warn(
        `SpeedDial: ${actions.length} actions. A speed dial is a short stack — at most ${SPEED_DIAL_MAX_ACTIONS}. Beyond that it is a menu, and a menu with a button on top of it is a menu with extra steps.`,
      );
    }
  }, [actions.length]);

  return (
    <Menu.Trigger>
      <ActionButton
        ref={ref}
        data-rdk-part={markedName('rdk-speed-dial__trigger')}
        className={cx('rdk-speed-dial__trigger', className)}
        label={label}
        icon={icon}
        position={position}
        offset={offset}
        size={size}
        tone={tone}
        emphasis={emphasis}
        isDisabled={isDisabled}
        // React Aria reports the generic `true` (a menu, in ARIA terms). The issue asks for the explicit
        // value, which is what a screen reader announces as a menu either way.
        aria-haspopup='menu'
      />
      <Menu.Popover
        // Above the button with a gap wide enough for the button's own arc, so the stack does not sit on it.
        placement={placementFor(position)}
        offset={size === 'xs' || size === 'sm' ? 8 : 12}
        // The page behind a speed dial stays usable: this is a menu, not a modal sheet.
        isNonModal
        {...part('rdk-speed-dial__menu')}
      >
        <Menu.Root
          aria-label={label}
          onAction={(key) => onAction?.(String(key))}
        >
          {actions.map((action) => (
            <Menu.Item
              key={action.id}
              id={action.id}
              icon={action.icon}
              textValue={action.label}
              isDisabled={action.isDisabled}
              onAction={action.onAction}
            >
              {action.label}
            </Menu.Item>
          ))}
        </Menu.Root>
      </Menu.Popover>
    </Menu.Trigger>
  );
});
