import {
  Button as RACButton,
  Header as RACHeader,
  Keyboard as RACKeyboard,
  Menu as RACMenu,
  MenuItem as RACMenuItem,
  MenuSection as RACMenuSection,
  MenuTrigger as RACMenuTrigger,
  Separator as RACSeparator,
  SubmenuTrigger as RACSubmenuTrigger,
  Text as RACText,
  type ButtonProps,
  type MenuItemProps,
  type MenuProps,
  type MenuSectionProps,
  type MenuTriggerProps,
  type PopoverProps,
  type TextProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './menu.css';
import { IconChevronRight } from '../../lib/icons.tsx';

const Trigger = RACMenuTrigger;
const Submenu = RACSubmenuTrigger;

const Root = forwardRef<HTMLDivElement, MenuProps<object>>(function MenuRoot({ className, ...props }, ref) {
  return (
    <RACMenu
      ref={ref}
      className={(renderProps) => cx('rdk-menu', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    />
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function MenuPopover({ className, ...props }, ref) {
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      className={(renderProps) =>
        cx('rdk-menu__popover', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Section = forwardRef<HTMLDivElement, MenuSectionProps<object>>(function MenuSection(
  { className, ...props },
  ref,
) {
  return (
    <RACMenuSection
      ref={ref}
      className={cx('rdk-menu__section', className)}
      {...props}
    />
  );
});

const SectionHeader = forwardRef<HTMLElement, { className?: string; children?: React.ReactNode }>(
  function MenuSectionHeader({ className, ...props }, ref) {
    return (
      <RACHeader
        ref={ref}
        className={cx('rdk-menu__section-header', className)}
        {...props}
      />
    );
  },
);

const Item = forwardRef<HTMLDivElement, MenuItemProps<object>>(function MenuItem(
  { className, children, ...props },
  ref,
) {
  return (
    <RACMenuItem
      ref={ref}
      className={(renderProps) =>
        cx('rdk-menu__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => {
        const content = typeof children === 'function' ? children(renderProps) : children;
        return (
          <>
            <span className='rdk-menu__item-label'>{content}</span>
            {renderProps.hasSubmenu ? (
              <span
                className='rdk-menu__item-caret'
                aria-hidden='true'
              >
                <IconChevronRight />
              </span>
            ) : null}
          </>
        );
      }}
    </RACMenuItem>
  );
});

const ItemDescription = forwardRef<HTMLElement, TextProps & { className?: string }>(function MenuItemDescription(
  { className, ...props },
  ref,
) {
  return (
    <RACText
      ref={ref}
      slot='description'
      className={cx('rdk-menu__item-description', className)}
      {...props}
    />
  );
});

const Shortcut = forwardRef<HTMLElement, { className?: string; children?: React.ReactNode }>(function MenuShortcut(
  { className, ...props },
  ref,
) {
  return (
    <RACKeyboard
      ref={ref}
      className={cx('rdk-menu__shortcut', className)}
      {...props}
    />
  );
});

const Separator = forwardRef<HTMLDivElement, { className?: string }>(function MenuSeparator(
  { className, ...props },
  ref,
) {
  return (
    <RACSeparator
      ref={ref}
      className={cx('rdk-menu__separator', className)}
      {...props}
    />
  );
});

export const Menu = {
  Trigger,
  Root,
  Popover,
  Section,
  SectionHeader,
  Item,
  ItemDescription,
  Shortcut,
  Separator,
  Submenu,
  Button: forwardRef<HTMLButtonElement, ButtonProps>(function MenuButton(props, ref) {
    return (
      <RACButton
        {...props}
        ref={ref}
      />
    );
  }),
};
export type { MenuTriggerProps };
