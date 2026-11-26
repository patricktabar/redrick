import { parseDate } from '@internationalized/date';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Calendar } from '../src/components/calendar/calendar.tsx';
import { DatePicker } from '../src/components/date-picker/date-picker.tsx';

const renderPicker = () =>
  render(
    <DatePicker.Root defaultValue={parseDate('2026-05-12')}>
      <DatePicker.Label>Due date</DatePicker.Label>
      <DatePicker.Group>
        <DatePicker.Input>{(segment) => <DatePicker.Segment segment={segment} />}</DatePicker.Input>
        <DatePicker.Button aria-label='Open calendar' />
      </DatePicker.Group>
      <DatePicker.Popover>
        <Calendar.Root>
          <Calendar.Header>
            <Calendar.NavButton
              direction='previous'
              aria-label='Previous month'
            />
            <Calendar.Heading />
            <Calendar.NavButton
              direction='next'
              aria-label='Next month'
            />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
            <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
          </Calendar.Grid>
        </Calendar.Root>
      </DatePicker.Popover>
    </DatePicker.Root>,
  );

describe('DatePicker', () => {
  it('renders a labelled date field with its segments', () => {
    renderPicker();
    expect(screen.getByText('Due date')).toHaveClass('rdk-date__label');
    expect(document.querySelectorAll('.rdk-date__segment').length).toBeGreaterThanOrEqual(3);
  });

  it('opens the calendar popover from its button', async () => {
    renderPicker();
    // RAC labels the calendar button from the field, so it has no name of its own here.
    await userEvent.click(document.querySelector('.rdk-datepicker__button') as HTMLElement);
    expect(await screen.findByRole('grid')).toBeInTheDocument();
    expect(document.querySelector('.rdk-calendar__heading')?.textContent).toMatch(/May 2026/i);
  });

  it('keeps the calendar closed until asked', () => {
    renderPicker();
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });
});
