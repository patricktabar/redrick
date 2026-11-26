import { parseDate } from '@internationalized/date';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Calendar } from '../src/components/calendar/calendar.tsx';

const renderCalendar = (onChange?: (v: unknown) => void) =>
  render(
    <Calendar.Root
      aria-label='Due date'
      defaultValue={parseDate('2026-05-12')}
      onChange={onChange}
    >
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
    </Calendar.Root>,
  );

describe('Calendar', () => {
  it('renders a labelled grid with a heading for the month', () => {
    renderCalendar();
    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(document.querySelector('.rdk-calendar__heading')?.textContent).toMatch(/May 2026/i);
  });

  it('marks the selected date', () => {
    renderCalendar();
    const selected = document.querySelector('.rdk-calendar__cell[data-selected]');
    expect(selected?.textContent).toContain('12');
  });

  it('selects another day on click', async () => {
    const onChange = vi.fn();
    renderCalendar(onChange);
    const cells = Array.from(document.querySelectorAll('.rdk-calendar__cell')).filter(
      (c) => c.textContent?.trim() === '20',
    );
    await userEvent.click(cells[0] as HTMLElement);
    expect(onChange).toHaveBeenCalled();
  });

  it('moves to the next month', async () => {
    renderCalendar();
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(document.querySelector('.rdk-calendar__heading')?.textContent).toMatch(/June 2026/i);
  });
});
