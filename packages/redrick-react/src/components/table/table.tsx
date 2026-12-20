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
import './table.css';

const Root = forwardRef<HTMLTableElement, TableProps>(function TableRoot({ className, ...props }, ref) {
  /*
   * A table cannot shrink below its columns' min-content width, so at a narrow viewport it widens the page
   * instead of itself. The wrapper is the scroll container; the table keeps its class and its ref.
   */
  return (
    <div className='rdk-table__scroll'>
      <RACTable
        ref={ref}
        className={(renderProps) =>
          cx('rdk-table', typeof className === 'function' ? className(renderProps) : className)
        }
        {...props}
      />
    </div>
  );
});

const ResizableContainer = forwardRef<HTMLDivElement, { className?: string; children?: React.ReactNode }>(
  function TableResizableContainer({ className, ...props }, ref) {
    return (
      <RACResizableContainer
        ref={ref}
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
        className={cx('rdk-table__footer', className)}
        {...props}
      />
    );
  },
);

export const Table = { Root, ResizableContainer, Header, Column, Resizer, Body, Row, Cell, Footer };
