import { parseDateTime, type DateValue } from '@internationalized/date';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Calendar } from '../src/components/calendar/calendar.tsx';
import { DateTimePicker } from '../src/components/datetime-picker/datetime-picker.tsx';
import { RangeCalendar } from '../src/components/range-calendar/range-calendar.tsx';

const segmentByLabel = (pattern: RegExp) =>
  screen.getAllByRole('spinbutton').find((node) => pattern.test(node.getAttribute('aria-label') ?? ''));

const SinglePicker = (props: {
  defaultValue?: DateValue;
  value?: DateValue | null;
  onChange?: (value: DateValue | null) => void;
  granularity?: 'hour' | 'minute' | 'second';
  hourCycle?: 12 | 24;
  isInvalid?: boolean;
  isDisabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) => (
  <DateTimePicker.Root
    {...props}
    selectionMode='single'
  >
    <DateTimePicker.Label>Starts at</DateTimePicker.Label>
    <DateTimePicker.Group>
      <DateTimePicker.Input>{(segment) => <DateTimePicker.Segment segment={segment} />}</DateTimePicker.Input>
      <DateTimePicker.Button aria-label='Open calendar' />
    </DateTimePicker.Group>
    <DateTimePicker.Description>Local time.</DateTimePicker.Description>
    <DateTimePicker.Error>Pick a time in the future.</DateTimePicker.Error>
    <DateTimePicker.Popover>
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
    </DateTimePicker.Popover>
  </DateTimePicker.Root>
);

const RangePicker = (props: {
  defaultValue?: { start: DateValue; end: DateValue };
  onChange?: (value: { start: DateValue; end: DateValue } | null) => void;
  granularity?: 'hour' | 'minute' | 'second';
  hourCycle?: 12 | 24;
  isInvalid?: boolean;
  isDisabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) => (
  <DateTimePicker.Root
    {...props}
    selectionMode='range'
  >
    <DateTimePicker.Label>Window</DateTimePicker.Label>
    <DateTimePicker.Group>
      <DateTimePicker.StartInput>{(segment) => <DateTimePicker.Segment segment={segment} />}</DateTimePicker.StartInput>
      <DateTimePicker.Separator />
      <DateTimePicker.EndInput>{(segment) => <DateTimePicker.Segment segment={segment} />}</DateTimePicker.EndInput>
      <DateTimePicker.Button aria-label='Open calendar' />
    </DateTimePicker.Group>
    <DateTimePicker.Error>End must follow start.</DateTimePicker.Error>
    <DateTimePicker.Popover>
      <RangeCalendar.Root>
        <RangeCalendar.Header>
          <RangeCalendar.Heading />
        </RangeCalendar.Header>
        <RangeCalendar.Grid>
          <RangeCalendar.GridHeader>
            {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
          </RangeCalendar.GridHeader>
          <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
        </RangeCalendar.Grid>
      </RangeCalendar.Root>
    </DateTimePicker.Popover>
  </DateTimePicker.Root>
);

describe('DateTimePicker', () => {
  it('renders one field with date and time segments under its label', () => {
    render(<SinglePicker defaultValue={parseDateTime('2026-05-12T09:30')} />);
    expect(screen.getByText('Starts at')).toHaveClass('rdk-date__label');
    expect(document.querySelector('.rdk-datetime')).toHaveAttribute('data-selection-mode', 'single');
    expect(document.querySelectorAll('.rdk-datepicker__input')).toHaveLength(1);
    expect(segmentByLabel(/hour/i)).toBeTruthy();
    expect(segmentByLabel(/minute/i)).toBeTruthy();
    expect(segmentByLabel(/month/i)?.textContent?.trim()).toBe('5');
    expect(segmentByLabel(/day/i)?.textContent?.trim()).toBe('12');
    expect(segmentByLabel(/year/i)?.textContent?.trim()).toBe('2026');
  });

  it('edits a segment from the keyboard and emits the updated date-time', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <SinglePicker
        defaultValue={parseDateTime('2026-05-12T09:30')}
        onChange={onChange}
      />,
    );
    const hour = segmentByLabel(/hour/i)!;
    hour.focus();
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenCalled();
    const value = onChange.mock.calls.at(-1)?.[0] as ReturnType<typeof parseDateTime>;
    expect(value.year).toBe(2026);
    expect(value.month).toBe(5);
    expect(value.day).toBe(12);
    expect(value.hour).toBe(10);
    expect(value.minute).toBe(30);
  });

  it('round-trips a controlled single value through onChange', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SinglePicker value={parseDateTime('2026-05-12T09:30')} />);
    const captured: { next: DateValue | null } = { next: null };
    const onChange = vi.fn((value: DateValue | null) => {
      captured.next = value;
    });
    rerender(
      <SinglePicker
        value={parseDateTime('2026-05-12T09:30')}
        onChange={onChange}
      />,
    );
    const minute = segmentByLabel(/minute/i)!;
    minute.focus();
    await user.keyboard('{ArrowUp}');
    expect((captured.next as ReturnType<typeof parseDateTime> | null)?.minute).toBe(31);
    rerender(
      <SinglePicker
        value={captured.next}
        onChange={onChange}
      />,
    );
    expect(segmentByLabel(/minute/i)?.textContent?.trim()).toBe('31');
  });

  it('honours hourCycle and optional seconds', () => {
    const { unmount } = render(
      <SinglePicker
        defaultValue={parseDateTime('2026-05-12T21:30')}
        hourCycle={24}
      />,
    );
    expect(segmentByLabel(/hour/i)?.textContent?.trim()).toBe('21');
    expect(segmentByLabel(/day period|am|pm/i)).toBeUndefined();
    unmount();

    render(
      <SinglePicker
        defaultValue={parseDateTime('2026-05-12T21:30:15')}
        hourCycle={12}
        granularity='second'
      />,
    );
    expect(segmentByLabel(/hour/i)?.textContent?.trim()).toBe('9');
    expect(segmentByLabel(/day period|am|pm/i)).toBeTruthy();
    expect(segmentByLabel(/second/i)?.textContent?.trim()).toBe('15');
  });

  it('renders the range as two date-time inputs with a separator', () => {
    render(
      <RangePicker
        defaultValue={{
          start: parseDateTime('2026-05-10T09:00'),
          end: parseDateTime('2026-05-14T17:30'),
        }}
      />,
    );
    expect(document.querySelector('.rdk-datetime')).toHaveAttribute('data-selection-mode', 'range');
    expect(document.querySelectorAll('.rdk-datepicker__input')).toHaveLength(2);
    expect(document.querySelector('.rdk-datetime__separator')).toHaveTextContent('–');
    expect(screen.getByText('Window')).toHaveClass('rdk-date__label');
  });

  it('edits the start of a range without touching the end', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <RangePicker
        defaultValue={{
          start: parseDateTime('2026-05-10T09:00'),
          end: parseDateTime('2026-05-14T17:30'),
        }}
        onChange={onChange}
      />,
    );
    const startHour = screen
      .getAllByRole('spinbutton')
      .filter((node) => /hour/i.test(node.getAttribute('aria-label') ?? ''))[0]!;
    startHour.focus();
    await user.keyboard('{ArrowUp}');
    const range = onChange.mock.calls.at(-1)?.[0] as {
      start: ReturnType<typeof parseDateTime>;
      end: ReturnType<typeof parseDateTime>;
    };
    expect(range.start.day).toBe(10);
    expect(range.start.hour).toBe(10);
    expect(range.end.day).toBe(14);
    expect(range.end.hour).toBe(17);
    expect(range.end.minute).toBe(30);
  });

  it('opens the calendar popover in both modes', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<SinglePicker defaultValue={parseDateTime('2026-05-12T09:30')} />);
    await user.click(document.querySelector('.rdk-datepicker__button') as HTMLElement);
    expect(await screen.findByRole('grid')).toBeInTheDocument();
    unmount();

    render(
      <RangePicker
        defaultValue={{
          start: parseDateTime('2026-05-10T09:00'),
          end: parseDateTime('2026-05-14T17:30'),
        }}
      />,
    );
    await user.click(document.querySelector('.rdk-datepicker__button') as HTMLElement);
    expect(await screen.findByRole('grid')).toBeInTheDocument();
  });

  it('shows the helper and error text and marks invalid and disabled states', () => {
    const { unmount } = render(
      <SinglePicker
        defaultValue={parseDateTime('2026-05-12T09:30')}
        isInvalid
      />,
    );
    expect(document.querySelector('.rdk-datetime')).toHaveAttribute('data-invalid');
    expect(screen.getByText('Local time.')).toHaveClass('rdk-date__hint');
    expect(screen.getByText('Pick a time in the future.')).toHaveClass('rdk-date__error');
    unmount();

    render(
      <SinglePicker
        defaultValue={parseDateTime('2026-05-12T09:30')}
        isDisabled
      />,
    );
    expect(document.querySelector('.rdk-datetime')).toHaveAttribute('data-disabled');
    expect(document.querySelector('.rdk-date__segment[data-disabled]')).toBeInTheDocument();
  });

  it('carries the control ladder on the root', () => {
    const { rerender } = render(<SinglePicker size='sm' />);
    expect(document.querySelector('.rdk-datetime')).toHaveAttribute('data-size', 'sm');
    rerender(<SinglePicker size='lg' />);
    expect(document.querySelector('.rdk-datetime')).toHaveAttribute('data-size', 'lg');
  });
});
