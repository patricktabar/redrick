import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Button } from '../button/button.tsx';
import { Menu } from '../menu/menu.tsx';
import { IconChevronDown } from '../../lib/icons.tsx';
import './split-button.css';

export interface SplitButtonItem {
  id: string;
  label: ReactNode;
  isDisabled?: boolean;
}

export interface SplitButtonProps {
  /** The action that happens if you click the big half. */
  label: ReactNode;
  onPress?: () => void;
  /** The other things you can do to the same object. */
  items: SplitButtonItem[];
  onItemAction?: (id: string) => void;
  emphasis?: 'solid' | 'outline';
  size?: 'sm' | 'md';
  /** `rounded` follows the control ladder; `pill` rounds both halves and keeps the seam. */
  shape?: 'rounded' | 'pill';
  isDisabled?: boolean;
  /** Accessible name for the toggle. Defaults to "More actions". */
  menuLabel?: string;
  className?: string;
}

/**
 * One primary action, and the menu of the things next to it.
 *
 * The halves are one control visually and two controls in the accessibility tree: the primary button says what
 * it does, the toggle is a menu button with its own name. Merging them into a single "button with a menu" makes
 * the default action unguessable for a screen reader.
 */
export const SplitButton = forwardRef<HTMLDivElement, SplitButtonProps>(function SplitButton(
  {
    label,
    onPress,
    items,
    onItemAction,
    emphasis = 'solid',
    size = 'md',
    shape = 'rounded',
    isDisabled = false,
    menuLabel = 'More actions',
    className,
  },
  ref,
) {
  return (
    <div
      ref={ref}
      data-emphasis={emphasis}
      data-size={size}
      data-rdk-part={markedName('rdk-split-button')}
      className={cx('rdk-split-button', shape === 'pill' && 'rdk-split-button--pill', className)}
    >
      <Button
        {...part('rdk-split-button__primary', 'rdk-button')}
        data-rdk-focus='control'
        emphasis={emphasis}
        size={size}
        isDisabled={isDisabled}
        onPress={onPress}
      >
        {label}
      </Button>
      <Menu.Trigger>
        <Menu.Button
          {...part('rdk-split-button__toggle')}
          data-rdk-focus='control'
          aria-label={menuLabel}
          isDisabled={isDisabled}
        >
          <IconChevronDown />
        </Menu.Button>
        <Menu.Popover placement='bottom end'>
          <Menu.Root onAction={(key) => onItemAction?.(String(key))}>
            {items.map((item) => (
              <Menu.Item
                key={item.id}
                id={item.id}
                isDisabled={item.isDisabled}
              >
                {item.label}
              </Menu.Item>
            ))}
          </Menu.Root>
        </Menu.Popover>
      </Menu.Trigger>
    </div>
  );
});
