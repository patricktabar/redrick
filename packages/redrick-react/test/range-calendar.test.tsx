import { parseDate } from '@internationalized/date';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RangeCalendar } from '../src/components/range-calendar/range-calendar.tsx';

const renderRange = (onChange?: (v: unknown) => void) =>
  render(
    <RangeCalendar.Root
      aria-label='Stay'
      defaultValue={{ start: parseDate('2026-05-10'), end: parseDate('2026-05-14') }}
      onChange={onChange}
    >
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
    </RangeCalendar.Root>,
  );

describe('RangeCalendar', () => {
  it('marks every day inside the default range', () => {
    renderRange();
    const selected = document.querySelectorAll('.rdk-calendar__cell[data-selected]');
    expect(selected.length).toBeGreaterThanOrEqual(5);
  });

  it('marks the start and end of the range', () => {
    renderRange();
    expect(document.querySelectorAll('[data-selection-start]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-selection-end]')).toHaveLength(1);
  });

  it('builds a new range from two clicks', async () => {
    const onChange = vi.fn();
    renderRange(onChange);
    const day = (n: string) =>
      Array.from(document.querySelectorAll('.rdk-calendar__cell'))
        .filter((c) => c.textContent?.trim() === n)
        .map((c) => (c.firstElementChild ?? c) as HTMLElement)[0] as HTMLElement;
    // The pressable element is the cell's inner button; onChange fires once the end is chosen.
    await userEvent.click(day('20'));
    await userEvent.click(day('24'));
    expect(onChange).toHaveBeenCalled();
    expect(document.querySelectorAll('.rdk-calendar__cell[data-selected]').length).toBeGreaterThanOrEqual(3);
  });
});
