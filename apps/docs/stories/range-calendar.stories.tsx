import { parseDate } from '@internationalized/date';
import { RangeCalendar } from '@patricktabar/redrick-react/range-calendar';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/RangeCalendar', component: RangeCalendar.Root } satisfies Meta<
  typeof RangeCalendar.Root
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <RangeCalendar.Root
      defaultValue={{ start: parseDate('2026-05-10'), end: parseDate('2026-05-14') }}
      aria-label='Stay'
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
    </RangeCalendar.Root>
  ),
};

/** A delivery window with five days in it, and the month in the story's language. */
function RangeCalendarRealContent() {
  const copy = useRealCopy();
  return (
    <RangeCalendar.Root
      defaultValue={{ start: parseDate('2026-12-15'), end: parseDate('2026-12-19') }}
      aria-label={copy.range.label}
    >
      <RangeCalendar.Header>
        <RangeCalendar.NavButton
          direction='previous'
          aria-label={copy.calendar.previous}
        />
        <RangeCalendar.Heading />
        <RangeCalendar.NavButton
          direction='next'
          aria-label={copy.calendar.next}
        />
      </RangeCalendar.Header>
      <RangeCalendar.Grid>
        <RangeCalendar.GridHeader>
          {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
        </RangeCalendar.GridHeader>
        <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
      </RangeCalendar.Grid>
    </RangeCalendar.Root>
  );
}

export const RealContent: Story = { render: () => <RangeCalendarRealContent /> };
