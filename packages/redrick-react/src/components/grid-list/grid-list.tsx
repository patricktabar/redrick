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
import { markedName, part } from '../../lib/part.ts';
import './grid-list.css';

const Root = forwardRef<HTMLDivElement, GridListProps<object>>(function GridListRoot({ className, ...props }, ref) {
  return (
    <RACGridList
      ref={ref}
      data-rdk-part={markedName('rdk-grid-list')}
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
      data-rdk-part={markedName('rdk-grid-list__item')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-grid-list__item', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    >
      {(renderProps) => (
        <span {...part('rdk-grid-list__content')}>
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
      data-rdk-part={markedName('rdk-grid-list__section')}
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
        data-rdk-part={markedName('rdk-grid-list__section-header')}
        className={cx('rdk-grid-list__section-header', className)}
        {...props}
      />
    );
  },
);

export const GridList = { Root, Item, Section, SectionHeader };
