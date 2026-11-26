import { parseDate } from '@internationalized/date';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { RangeCalendar } from '../src/components/range-calendar/range-calendar.tsx';
import { DateRangePicker } from '../src/components/date-range-picker/date-range-picker.tsx';

const renderPicker = () =>
  render(
    <DateRangePicker.Root defaultValue={{ start: parseDate('2026-05-10'), end: parseDate('2026-05-14') }}>
      <DateRangePicker.Label>Stay</DateRangePicker.Label>
      <DateRangePicker.Group>
        <DateRangePicker.StartInput>
          {(segment) => <DateRangePicker.Segment segment={segment} />}
        </DateRangePicker.StartInput>
        <span className='rdk-daterange__separator'>–</span>
        <DateRangePicker.EndInput>
          {(segment) => <DateRangePicker.Segment segment={segment} />}
        </DateRangePicker.EndInput>
        <DateRangePicker.Button aria-label='Open calendar' />
      </DateRangePicker.Group>
      <DateRangePicker.Popover>
        <RangeCalendar.Root>
          <RangeCalendar.Header>
            <RangeCalendar.NavButton
              direction='previous'
              aria-label='Previous month'
            />
            <RangeCalendar.Heading />
            <RangeCalendar.NavButton
              direction='next'
              aria-label='Next month'
            />
          </RangeCalendar.Header>
          <RangeCalendar.Grid>
            <RangeCalendar.GridHeader>
              {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
            </RangeCalendar.GridHeader>
            <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
          </RangeCalendar.Grid>
        </RangeCalendar.Root>
      </DateRangePicker.Popover>
    </DateRangePicker.Root>,
  );

describe('DateRangePicker', () => {
  it('renders two segment groups under one label', () => {
    renderPicker();
    expect(screen.getByText('Stay')).toHaveClass('rdk-date__label');
    expect(document.querySelectorAll('.rdk-datepicker__input')).toHaveLength(2);
  });

  it('opens the range calendar in a popover', async () => {
    renderPicker();
    await userEvent.click(document.querySelector('.rdk-datepicker__button') as HTMLElement);
    expect(await screen.findByRole('grid')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-selection-start]')).toHaveLength(1);
  });
});
