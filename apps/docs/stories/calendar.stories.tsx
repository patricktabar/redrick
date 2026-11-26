import { parseDate } from '@internationalized/date';
import { Calendar } from '@patricktabar/redrick-react/calendar';
import type { DateValue } from '@internationalized/date';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Calendar', component: Calendar.Root } satisfies Meta<typeof Calendar.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const Full = (props: { defaultValue?: DateValue; isDisabled?: boolean }) => (
  <Calendar.Root
    aria-label='Due date'
    {...props}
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
  </Calendar.Root>
);

export const Playground: Story = { render: () => <Full defaultValue={parseDate('2026-05-12')} /> };

export const Disabled: Story = {
  render: () => (
    <Full
      isDisabled
      defaultValue={parseDate('2026-05-12')}
    />
  ),
};
