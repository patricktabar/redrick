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
import { forwardRef, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './menu.css';
import { IconCheck, IconChevronRight } from '../../lib/icons.tsx';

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
      data-rdk-sheen='true'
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

const Item = forwardRef<
  HTMLDivElement,
  MenuItemProps<object> & {
    /** Leading icon. Icons sit left, actions and indicators sit right, in every menu. */
    icon?: ReactNode;
    /** Keyboard hint rendered at the trailing edge, before any caret. */
    shortcut?: ReactNode;
    /** Destructive actions read in the danger tone and take a danger-tinted hover. */
    emphasis?: 'default' | 'danger';
    /**
     * Where the leading icon sits. `start` is the house default — the guideline says icons left,
     * actions right — but a product with its own convention can move it without forking the row.
     */
    iconSide?: 'start' | 'end';
    /** Where the selection indicator sits. Default `end`, same reasoning. */
    indicatorSide?: 'start' | 'end';
  }
>(function MenuItem(
  { className, children, icon, shortcut, emphasis = 'default', iconSide = 'start', indicatorSide = 'end', ...props },
  ref,
) {
  return (
    <RACMenuItem
      ref={ref}
      data-danger={emphasis === 'danger' ? 'true' : undefined}
      data-icon-side={iconSide}
      data-indicator-side={indicatorSide}
      className={(renderProps) =>
        cx('rdk-menu__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => {
        const content = typeof children === 'function' ? children(renderProps) : children;
        return (
          <>
            {icon ? (
              <span
                className='rdk-menu__item-icon'
                aria-hidden='true'
              >
                {icon}
              </span>
            ) : null}
            <span className='rdk-menu__item-label'>{content}</span>
            {shortcut ? <RACKeyboard className='rdk-menu__shortcut'>{shortcut}</RACKeyboard> : null}
            {/* One indicator for both roles: CSS decides check vs dot from the role RAC sets. */}
            <span
              className='rdk-menu__indicator'
              aria-hidden='true'
            >
              <IconCheck className='rdk-menu__indicator-check' />
              <span className='rdk-menu__indicator-dot' />
            </span>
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
