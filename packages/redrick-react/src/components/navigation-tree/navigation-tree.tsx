import {
  Button as RACButton,
  Header as RACHeader,
  NavigationTree as RACNavigationTree,
  NavigationTreeItem as RACNavigationTreeItem,
  NavigationTreeItemContent as RACNavigationTreeItemContent,
  NavigationTreeSection as RACNavigationTreeSection,
  type ButtonProps,
  type NavigationTreeItemProps,
  type NavigationTreeProps,
  type NavigationTreeSectionProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import '../tree/tree.css';
import './navigation-tree.css';

const Root = forwardRef<HTMLDivElement, NavigationTreeProps<object>>(function NavigationTreeRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACNavigationTree
      ref={ref}
      data-rdk-part={markedName('rdk-tree')}
      className={(renderProps) =>
        cx('rdk-tree', 'rdk-nav-tree', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Item = forwardRef<HTMLDivElement, NavigationTreeItemProps<object>>(function NavigationTreeItem(
  { className, ...props },
  ref,
) {
  return (
    <RACNavigationTreeItem
      ref={ref}
      data-rdk-part={markedName('rdk-tree__item')}
      className={(renderProps) =>
        cx('rdk-tree__item', 'rdk-nav-tree__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const ItemContent = forwardRef<HTMLDivElement, { className?: string; children?: React.ReactNode }>(
  function NavigationTreeItemContent({ className, children }, ref) {
    return (
      <RACNavigationTreeItemContent>
        <div
          ref={ref}
          data-rdk-part={markedName('rdk-tree__content')}
          data-rdk-focus='control'
          className={cx('rdk-tree__content', className)}
        >
          {children}
        </div>
      </RACNavigationTreeItemContent>
    );
  },
);

/** NavigationTreeSection takes no ref in RAC 1.22. */
const Section = ({ className, ...props }: NavigationTreeSectionProps<object>) => (
  <RACNavigationTreeSection
    data-rdk-part={markedName('rdk-nav-tree__section')}
    className={cx('rdk-nav-tree__section', className)}
    {...props}
  />
);

const SectionHeader = forwardRef<HTMLElement, { className?: string; children?: React.ReactNode }>(
  function NavigationTreeSectionHeader({ className, ...props }, ref) {
    return (
      <RACHeader
        ref={ref}
        data-rdk-part={markedName('rdk-tree__section-header')}
        className={cx('rdk-tree__section-header', className)}
        {...props}
      />
    );
  },
);

/**
 * The caret. Without it a navigation tree is a plain indented list: nothing says a section opens.
 * Same slot React Aria expects (`chevron`), same rotation as the tree family.
 */
const ExpandButton = forwardRef<HTMLButtonElement, ButtonProps>(function NavigationTreeExpandButton(
  { className, ...props },
  ref,
) {
  return (
    <RACButton
      ref={ref}
      slot='chevron'
      data-rdk-part={markedName('rdk-navigation-tree__chevron')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-navigation-tree__chevron', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const NavigationTree = { Root, Item, ItemContent, ExpandButton, Section, SectionHeader };
