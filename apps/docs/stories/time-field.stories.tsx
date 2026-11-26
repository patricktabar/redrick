import { parseTime } from '@internationalized/date';
import { TimeField } from '@patricktabar/redrick-react/time-field';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/TimeField', component: TimeField.Root } satisfies Meta<typeof TimeField.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 200 }}>
      <TimeField.Root defaultValue={parseTime('09:30')}>
        <TimeField.Label>Start time</TimeField.Label>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
      </TimeField.Root>
    </div>
  ),
};

export const WithSeconds: Story = {
  render: () => (
    <div style={{ maxWidth: 220 }}>
      <TimeField.Root
        granularity='second'
        defaultValue={parseTime('09:30:15')}
      >
        <TimeField.Label>Starts at</TimeField.Label>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
      </TimeField.Root>
    </div>
  ),
};
