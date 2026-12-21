import {
  Button as RACButton,
  Calendar as RACCalendar,
  CalendarCell as RACCalendarCell,
  CalendarGrid as RACCalendarGrid,
  CalendarGridBody as RACCalendarGridBody,
  CalendarGridHeader as RACCalendarGridHeader,
  CalendarHeading as RACCalendarHeading,
  type ButtonProps,
  type CalendarCellProps,
  type CalendarGridBodyProps,
  type CalendarGridHeaderProps,
  type CalendarGridProps,
  type CalendarProps,
  type CalendarHeadingProps,
} from 'react-aria-components';
import type { DateValue } from '@internationalized/date';
import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import './calendar.css';
import { IconChevronLeft, IconChevronRight } from '../../lib/icons.tsx';

const Root = forwardRef<HTMLDivElement, CalendarProps<DateValue>>(function CalendarRoot({ className, ...props }, ref) {
  return (
    <RACCalendar
      ref={ref}
      data-rdk-part={markedName('rdk-calendar')}
      className={(renderProps) =>
        cx('rdk-calendar', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const Header = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CalendarHeader(
  { className, ...props },
  ref,
) {
  return (
    <header
      ref={ref}
      data-rdk-part={markedName('rdk-calendar__header')}
      className={cx('rdk-calendar__header', className)}
      {...props}
    />
  );
});

const Heading = forwardRef<HTMLHeadingElement, CalendarHeadingProps>(function CalendarHeading(
  { className, ...props },
  ref,
) {
  return (
    <RACCalendarHeading
      ref={ref}
      data-rdk-part={markedName('rdk-calendar__heading')}
      className={cx('rdk-calendar__heading', className)}
      {...props}
    />
  );
});

const NavButton = forwardRef<HTMLButtonElement, ButtonProps & { direction: 'previous' | 'next' }>(
  function CalendarNavButton({ className, direction, ...props }, ref) {
    return (
      <RACButton
        ref={ref}
        slot={direction}
        data-rdk-part={markedName('rdk-calendar__nav')}
        data-rdk-focus='control'
        className={(renderProps) =>
          cx('rdk-calendar__nav', typeof className === 'function' ? className(renderProps) : className)
        }
        {...props}
      >
        <span aria-hidden='true'>{direction === 'previous' ? <IconChevronLeft /> : <IconChevronRight />}</span>
      </RACButton>
    );
  },
);

const Grid = forwardRef<HTMLTableElement, CalendarGridProps>(function CalendarGrid({ className, ...props }, ref) {
  return (
    <RACCalendarGrid
      ref={ref}
      data-rdk-part={markedName('rdk-calendar__grid')}
      className={cx('rdk-calendar__grid', className)}
      {...props}
    />
  );
});

const GridHeader = forwardRef<HTMLTableSectionElement, CalendarGridHeaderProps>(function CalendarGridHeader(
  { className, ...props },
  ref,
) {
  return (
    <RACCalendarGridHeader
      ref={ref}
      data-rdk-part={markedName('rdk-calendar__head')}
      className={cx('rdk-calendar__head', className)}
      {...props}
    />
  );
});

const GridBody = forwardRef<HTMLTableSectionElement, CalendarGridBodyProps>(function CalendarGridBody(
  { className, ...props },
  ref,
) {
  return (
    <RACCalendarGridBody
      ref={ref}
      data-rdk-part={markedName('rdk-calendar__body')}
      className={cx('rdk-calendar__body', className)}
      {...props}
    />
  );
});

const Cell = forwardRef<HTMLTableCellElement, CalendarCellProps>(function CalendarCell({ className, ...props }, ref) {
  return (
    <RACCalendarCell
      ref={ref}
      data-rdk-part={markedName('rdk-calendar__cell')}
      data-rdk-focus='control'
      className={(renderProps) =>
        cx('rdk-calendar__cell', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

const HeaderCell = ({ children }: { children?: React.ReactNode }) => (
  <th {...part('rdk-calendar__head-cell')}>{children}</th>
);

export const Calendar = { Root, Header, Heading, NavButton, Grid, GridHeader, HeaderCell, GridBody, Cell };
