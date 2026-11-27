import {
  GridList as RACGridList,
  GridListItem as RACGridListItem,
  GridListSection as RACGridListSection,
  Header as RACHeader,
  type GridListItemProps,
  type GridListProps,
  type GridListSectionProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import './grid-list.css';

const Root = forwardRef<HTMLDivElement, GridListProps<object>>(function GridListRoot({ className, ...props }, ref) {
  return (
    <RACGridList
      ref={ref}
      className={(renderProps) =>
        cx('rdk-grid-list', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Item = forwardRef<HTMLDivElement, GridListItemProps<object>>(function GridListItem(
  { className, children, textValue, ...props },
  ref,
) {
  return (
    <RACGridListItem
      ref={ref}
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      className={(renderProps) =>
        cx('rdk-grid-list__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <span className='rdk-grid-list__content'>
          {typeof children === 'function' ? children(renderProps) : children}
        </span>
      )}
    </RACGridListItem>
  );
});

const Section = forwardRef<HTMLDivElement, GridListSectionProps<object>>(function GridListSection(
  { className, ...props },
  ref,
) {
  return (
    <RACGridListSection
      ref={ref}
      className={cx('rdk-grid-list__section', className)}
      {...props}
    />
  );
});

const SectionHeader = forwardRef<HTMLElement, { className?: string; children?: React.ReactNode }>(
  function GridListSectionHeader({ className, ...props }, ref) {
    return (
      <RACHeader
        ref={ref}
        className={cx('rdk-grid-list__section-header', className)}
        {...props}
      />
    );
  },
);

export const GridList = { Root, Item, Section, SectionHeader };
