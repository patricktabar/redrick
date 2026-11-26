import { Meter } from '@patricktabar/redrick-react/meter';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Meter',
  component: Meter,
  args: { label: 'Storage', value: 62, maxValue: 100, showValue: true, size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
} satisfies Meta<typeof Meter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Thresholds: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      <Meter
        {...args}
        value={15}
        label='Low'
      />
      <Meter
        {...args}
        value={62}
        label='Normal'
      />
      <Meter
        {...args}
        value={95}
        label='Critical'
      />
    </div>
  ),
};
