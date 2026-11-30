import { parseDate, type DateValue } from '@internationalized/date';
import { DateRangePicker } from '@patricktabar/redrick-react/date-range-picker';
import { RangeCalendar } from '@patricktabar/redrick-react/range-calendar';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/DateRangePicker', component: DateRangePicker.Root } satisfies Meta<
  typeof DateRangePicker.Root
>;
export default meta;
type Story = StoryObj<typeof meta>;

const Picker = (props: { defaultValue?: { start: DateValue; end: DateValue } }) => (
  <div style={{ maxWidth: 380 }}>
    <DateRangePicker.Root {...props}>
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
    </DateRangePicker.Root>
  </div>
);

export const Playground: Story = {
  render: () => <Picker defaultValue={{ start: parseDate('2026-05-10'), end: parseDate('2026-05-14') }} />,
};
export const Empty: Story = { render: () => <Picker /> };
