import { RangeCalendar as RACRangeCalendar, type RangeCalendarProps } from 'react-aria-components';
import type { DateValue } from '@internationalized/date';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName } from '../../lib/part.ts';
import { Calendar } from '../calendar/calendar.tsx';
import '../calendar/calendar.css';
import './range-calendar.css';

/** Same parts as Calendar; only the root changes, because RAC shares the grid and cells. */
const Root = forwardRef<HTMLDivElement, RangeCalendarProps<DateValue>>(function RangeCalendarRoot(
  { className, ...props },
  ref,
) {
  return (
    <RACRangeCalendar
      ref={ref}
      data-rdk-part={markedName('rdk-range-calendar')}
      className={(renderProps) =>
        cx('rdk-calendar', 'rdk-range-calendar', typeof className === 'function' ? className(renderProps) : className)
      }
      {...props}
    />
  );
});

export const RangeCalendar = {
  Root,
  Header: Calendar.Header,
  Heading: Calendar.Heading,
  NavButton: Calendar.NavButton,
  Grid: Calendar.Grid,
  GridHeader: Calendar.GridHeader,
  HeaderCell: Calendar.HeaderCell,
  GridBody: Calendar.GridBody,
  Cell: Calendar.Cell,
};
