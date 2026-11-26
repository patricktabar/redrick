import { parseDate } from '@internationalized/date';
import { RangeCalendar } from '@patricktabar/redrick-react/range-calendar';
import type { Meta, StoryObj } from '@storybook/react';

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
