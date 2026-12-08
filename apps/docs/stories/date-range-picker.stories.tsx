import { parseDate, type DateValue } from '@internationalized/date';
import { DateRangePicker } from '@patricktabar/redrick-react/date-range-picker';
import { RangeCalendar } from '@patricktabar/redrick-react/range-calendar';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/DateRangePicker', component: DateRangePicker.Root } satisfies Meta<
  typeof DateRangePicker.Root
>;
export default meta;
type Story = StoryObj<typeof meta>;

const Picker = (props: {
  defaultValue?: { start: DateValue; end: DateValue };
  presets?: boolean;
}) => (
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
        {props.presets ? (
          <DateRangePicker.Presets
            presets={[
              { id: 'today', label: 'Today', start: parseDate('2026-05-10'), end: parseDate('2026-05-10') },
              { id: 'week', label: 'Last 7 days', start: parseDate('2026-05-04'), end: parseDate('2026-05-10') },
              { id: 'month', label: 'This month', start: parseDate('2026-05-01'), end: parseDate('2026-05-31') },
              { id: 'quarter', label: 'Last 90 days', start: parseDate('2026-02-10'), end: parseDate('2026-05-10') },
            ]}
          />
        ) : null}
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
/** Empty, with the quick ranges offered above the calendar. */
export const WithPresets: Story = {
  render: () => <Picker presets defaultValue={{ start: parseDate('2026-05-04'), end: parseDate('2026-05-10') }} />,
};
export const Empty: Story = { render: () => <Picker /> };
