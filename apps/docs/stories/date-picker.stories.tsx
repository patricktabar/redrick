import { parseDate } from '@internationalized/date';
import { Calendar } from '@patricktabar/redrick-react/calendar';
import { DatePicker } from '@patricktabar/redrick-react/date-picker';
import type { DateValue } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/DatePicker', component: DatePicker.Root } satisfies Meta<typeof DatePicker.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const Picker = (props: { defaultValue?: DateValue; isDisabled?: boolean }) => (
  <div style={{ maxWidth: 240 }}>
    <DatePicker.Root {...props}>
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
    </DatePicker.Root>
  </div>
);

export const Playground: Story = { render: () => <Picker defaultValue={parseDate('2026-05-12')} /> };
export const Empty: Story = { render: () => <Picker /> };
export const Disabled: Story = {
  render: () => (
    <Picker
      isDisabled
      defaultValue={parseDate('2026-05-12')}
    />
  ),
};
