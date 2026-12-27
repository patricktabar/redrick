import { parseDate } from '@internationalized/date';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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

  /*
   * The grid stretches: day cells used to be flex boxes with a fixed 36px width inside columns that grew,
   * so the weekday header drifted off the days and the range — painted by the cells — broke into squares.
   * jsdom has no layout, so the assertion is on the rules that make the layout.
   */
  describe('the grid holds its shape at any width', () => {
    const stylesheet = readFileSync(
      join(process.cwd(), 'src/components/calendar/calendar.css'),
      'utf8',
    );
    const rule = (selector: string) => {
      const start = stylesheet.indexOf(selector);
      expect(start).toBeGreaterThan(-1);
      return stylesheet.slice(start, stylesheet.indexOf('}', start));
    };

    it('fixes the table layout, so seven columns stay equal', () => {
      const grid = rule('.rdk-calendar__grid');
      expect(grid).toContain('table-layout: fixed');
      expect(grid).toContain('inline-size: 100%');
    });

    it('fills the column with the cell, and caps the calendar at seven cells', () => {
      /*
       * The class lands on React Aria's pressable div inside the <td>, not on the cell: the <td> is the
       * column. The cell fills it and the calendar caps its own width at seven cells, so a column is one
       * cell wide — the days sit under the weekday initials and touch, which is what keeps a range band
       * continuous. The test used to assert "no display that leaves the table box model" on the premise
       * that the class was on the <td>; it never was.
       */
      const cell = rule('.rdk-calendar__cell {');
      expect(cell).toContain('inline-size: 100%');
      expect(cell).toContain('block-size: var(--rdk-calendar-cell)');
      const root = rule('.rdk-calendar {');
      expect(root).toContain('max-inline-size: calc(var(--rdk-calendar-cell) * 7');
    });

    it('paints the days between the ends as one band', () => {
      // The band belongs to the range calendar, and it is continuous only because a cell is as wide as its
      // column: it squares off the middle and rounds the two ends.
      const range = readFileSync(
        join(process.cwd(), 'src/components/range-calendar/range-calendar.css'),
        'utf8',
      );
      const band = range.slice(range.indexOf('[data-selected]'), range.indexOf('[data-selection-start],'));
      expect(band).toContain('border-radius: 0');
      expect(band).toContain('--rdk-tone-accent-subtle');
    });
  });
});
