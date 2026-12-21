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
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Popover as RPopover } from '../popover/popover.tsx';
import '../popover/popover.css';
import './menu.css';
import { IconCheck, IconChevronRight } from '../../lib/icons.tsx';
import { Spinner } from '../spinner/spinner.tsx';

const Trigger = RACMenuTrigger;
const Submenu = RACSubmenuTrigger;

export interface MenuRootProps extends MenuProps<object> {
  /** What the menu shows when it has nothing to show — an empty list is a state, not a blank panel. */
  emptyState?: ReactNode;
}

const Root = forwardRef<HTMLDivElement, MenuRootProps>(function MenuRoot(
  { className, emptyState, renderEmptyState, ...props },
  ref,
) {
  return (
    <RACMenu
      ref={ref}
      data-rdk-part={markedName('rdk-menu')}
      className={(renderProps) => cx('rdk-menu', typeof className === 'function' ? className(renderProps) : className)}
      renderEmptyState={renderEmptyState ?? (emptyState ? () => emptyState : undefined)}
      {...props}
    />
  );
});

/**
 * A row that is not a choice: it reports that the list is working. Disabled rather than hidden, so arrow
 * keys skip it and screen readers still announce it as unavailable instead of silently changing the list.
 */
const Loading = forwardRef<HTMLDivElement, { label?: string; className?: string }>(function MenuLoading(
  { label = 'Loading…', className },
  ref,
) {
  return (
    <RACMenuItem
      ref={ref}
      isDisabled
      textValue={label}
      data-rdk-part={markedName('rdk-menu__item')}
      data-rdk-focus='control'
      className={cx('rdk-menu__item', 'rdk-menu__loading', className)}
    >
      <Spinner
        size='sm'
        label={label}
      />
      <span {...part('rdk-menu__item-label')}>{label}</span>
    </RACMenuItem>
  );
});

/**
 * The last row of a long menu: fetch the next page, or say you are fetching it.
 */
const LoadMore = forwardRef<
  HTMLDivElement,
  {
    onLoadMore?: () => void;
    isLoading?: boolean;
    label?: string;
    loadingLabel?: string;
    className?: string;
  }
>(function MenuLoadMore(
  { onLoadMore, isLoading = false, label = 'Load more', loadingLabel = 'Loading…', className },
  ref,
) {
  if (isLoading) {
    return (
      <Loading
        ref={ref}
        label={loadingLabel}
        className={className}
      />
    );
  }
  return (
    <Item
      ref={ref}
      className={className}
      shouldCloseOnSelect={false}
      onAction={onLoadMore}
    >
      {label}
    </Item>
  );
});

/** The panel a menu shows when its collection is empty. */
const EmptyState = forwardRef<
  HTMLDivElement,
  { title?: string; description?: string; icon?: ReactNode; className?: string }
>(function MenuEmptyState({ title = 'Nothing here', description, icon, className }, ref) {
  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-menu__empty')}
      className={cx('rdk-menu__empty', className)}
    >
      {icon ? (
        <span
          {...part('rdk-menu__empty-icon')}
          aria-hidden='true'
        >
          {icon}
        </span>
      ) : null}
      <span {...part('rdk-menu__empty-title')}>{title}</span>
      {description ? <span {...part('rdk-menu__empty-description')}>{description}</span> : null}
    </div>
  );
});

const Popover = forwardRef<HTMLDivElement, PopoverProps>(function MenuPopover({ className, ...props }, ref) {
  return (
    <RPopover.Root
      ref={ref}
      offset={4}
      data-rdk-sheen='true'
      data-rdk-part={markedName('rdk-menu__popover')}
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
      data-rdk-part={markedName('rdk-menu__section')}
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
        data-rdk-part={markedName('rdk-menu__section-header')}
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
      data-rdk-part={markedName('rdk-menu__item')}
      data-rdk-focus='control'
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
                {...part('rdk-menu__item-icon')}
                aria-hidden='true'
              >
                {icon}
              </span>
            ) : null}
            <span {...part('rdk-menu__item-label')}>{content}</span>
            {shortcut ? <RACKeyboard {...part('rdk-menu__shortcut')}>{shortcut}</RACKeyboard> : null}
            {/* One indicator for both roles: CSS decides check vs dot from the role RAC sets. */}
            <span
              {...part('rdk-menu__indicator')}
              aria-hidden='true'
            >
              <IconCheck {...part('rdk-menu__indicator-check')} />
              <span {...part('rdk-menu__indicator-dot')} />
            </span>
            {renderProps.hasSubmenu ? (
              <span
                {...part('rdk-menu__item-caret')}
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
      data-rdk-part={markedName('rdk-menu__item-description')}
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
      data-rdk-part={markedName('rdk-menu__shortcut')}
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
      data-rdk-part={markedName('rdk-menu__separator')}
      className={cx('rdk-menu__separator', className)}
      {...props}
    />
  );
});

/** The label slot of a section header. A bare string still reads as a label; this makes it explicit. */
const SectionLabel = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function MenuSectionLabel(
  { className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      {...part('rdk-menu__section-label')}
      className={cx('rdk-menu__section-label', className)}
      {...props}
    />
  );
});

/** The trailing slot of a section header — a count, a status. Quiet, and without the label's tracking. */
const SectionDetail = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function MenuSectionDetail(
  { className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      {...part('rdk-menu__section-detail')}
      className={cx('rdk-menu__section-detail', className)}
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
  SectionLabel,
  SectionDetail,
  Item,
  ItemDescription,
  Loading,
  LoadMore,
  EmptyState,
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
