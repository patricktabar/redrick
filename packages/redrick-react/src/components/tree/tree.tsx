import {
  Button as RACButton,
  type SectionProps,
  Tree as RACTree,
  TreeItem as RACTreeItem,
  TreeItemContent as RACTreeItemContent,
  TreeSection as RACTreeSection,
  Header as RACHeader,
  type ButtonProps,
  type TreeItemProps,
  type TreeProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import './tree.css';

const Root = forwardRef<HTMLDivElement, TreeProps<object>>(function TreeRoot({ className, ...props }, ref) {
  return (
    <RACTree
      ref={ref}
      className={(renderProps) => cx('rdk-tree', typeof className === 'function' ? className(renderProps) : className)}
      {...props}
    />
  );
});

const Item = forwardRef<HTMLDivElement, TreeItemProps<object>>(function TreeItem({ className, ...props }, ref) {
  return (
    <RACTreeItem
      ref={ref}
      className={(renderProps) =>
        cx('rdk-tree__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const ItemContent = forwardRef<HTMLDivElement, { className?: string; children?: React.ReactNode }>(
  function TreeItemContent({ className, children }, ref) {
    return (
      <RACTreeItemContent>
        <div
          ref={ref}
          className={cx('rdk-tree__content', className)}
        >
          {children}
        </div>
      </RACTreeItemContent>
    );
  },
);

const ExpandButton = forwardRef<HTMLButtonElement, ButtonProps>(function TreeExpandButton(
  { className, ...props },
  ref,
) {
  return (
    <RACButton
      ref={ref}
      slot='chevron'
      className={(renderProps) =>
        cx('rdk-tree__chevron', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Section = forwardRef<HTMLDivElement, SectionProps<object>>(function TreeSectionRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACTreeSection
      ref={ref}
      className={cx('rdk-tree__section', className)}
      {...props}
    />
  );
});

const SectionHeader = forwardRef<HTMLElement, { className?: string; children?: React.ReactNode }>(
  function TreeSectionHeader({ className, ...props }, ref) {
    return (
      <RACHeader
        ref={ref}
        className={cx('rdk-tree__section-header', className)}
        {...props}
      />
    );
  },
);

export const Tree = { Root, Item, ItemContent, ExpandButton, Section, SectionHeader };
