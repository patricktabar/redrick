import {
  Cell as RACCel,
  Column as RACColumn,
  ColumnResizer as RACColumnResizer,
  ResizableTableContainer as RACResizableContainer,
  Row as RACRow,
  Table as RACTable,
  TableBody as RACTableBody,
  TableFooter as RACTableFooter,
  TableHeader as RACTableHeader,
  type CellProps,
  type ColumnProps,
  type RowProps,
  type TableBodyProps,
  type TableHeaderProps,
  type TableProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { ScrollArea } from '../scroll-area/scroll-area.tsx';
import './table.css';

const Root = forwardRef<HTMLTableElement, TableProps & { maxHeight?: string }>(function TableRoot(
  { className, maxHeight, ...props },
  ref,
) {
  const table = (
    <RACTable
      ref={ref}
      data-rdk-part={markedName('rdk-table')}
      className={(renderProps) =>
        cx('rdk-table', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
  /*
   * A table cannot shrink below its columns' min-content width, so at a narrow viewport it widens the page
   * instead of itself. The wrapper is the scroll container; the table keeps its class and its ref.
   *
   * With `maxHeight` the wrapper becomes an overlay scroll area on both axes and the header sticks to the top of
   * the scrollport, so the body rows scroll under a fixed header.
   */
  if (maxHeight == null) {
    return <div {...part('rdk-table__scroll')}>{table}</div>;
  }
  return (
    <ScrollArea
      variant='overlay'
      autoHide='leave'
      orientation='both'
      maxHeight={maxHeight}
      {...part('rdk-table__scroll')}
      data-scroll='y'
      className='rdk-table__scroll'
    >
      {table}
    </ScrollArea>
  );
});

const ResizableContainer = forwardRef<HTMLDivElement, { className?: string; children?: React.ReactNode }>(
  function TableResizableContainer({ className, ...props }, ref) {
    return (
      <RACResizableContainer
        ref={ref}
        data-rdk-part={markedName('rdk-table__resizer-wrap')}
        className={cx('rdk-table__resizer-wrap', className)}
        {...props}
      />
    );
  },
);

const Header = forwardRef<HTMLTableSectionElement, TableHeaderProps<object>>(function TableHeader(
  { className, ...props },
  ref,
) {
  return (
    <RACTableHeader
      ref={ref}
      data-rdk-part={markedName('rdk-table__header')}
      className={(renderProps) =>
        cx('rdk-table__header', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Column = forwardRef<HTMLTableCellElement, ColumnProps>(function TableColumn({ className, ...props }, ref) {
  return (
    <RACColumn
      ref={ref}
      data-rdk-part={markedName('rdk-table__column')}
      className={(renderProps) =>
        cx('rdk-table__column', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Resizer = forwardRef<HTMLDivElement, { className?: string }>(function TableResizer({ className, ...props }, ref) {
  return (
    <RACColumnResizer
      ref={ref}
      data-rdk-part={markedName('rdk-table__resizer')}
      className={cx('rdk-table__resizer', className)}
      {...props}
    />
  );
});

const Body = forwardRef<HTMLTableSectionElement, TableBodyProps<object>>(function TableBody(
  { className, ...props },
  ref,
) {
  return (
    <RACTableBody
      ref={ref}
      data-rdk-part={markedName('rdk-table__body')}
      className={(renderProps) =>
        cx('rdk-table__body', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Row = forwardRef<HTMLTableRowElement, RowProps<object>>(function TableRow({ className, ...props }, ref) {
  return (
    <RACRow
      ref={ref}
      data-rdk-part={markedName('rdk-table__row')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-table__row', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Cell = forwardRef<HTMLTableCellElement, CellProps>(function TableCell({ className, ...props }, ref) {
  return (
    <RACCel
      ref={ref}
      data-rdk-part={markedName('rdk-table__cell')}
      className={(renderProps) =>
        cx('rdk-table__cell', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Footer = forwardRef<HTMLTableSectionElement, { className?: string; children?: React.ReactNode }>(
  function TableFooter({ className, ...props }, ref) {
    return (
      <RACTableFooter
        ref={ref}
        data-rdk-part={markedName('rdk-table__footer')}
        className={cx('rdk-table__footer', className)}
        {...props}
      />
    );
  },
);

export const Table = { Root, ResizableContainer, Header, Column, Resizer, Body, Row, Cell, Footer };
