import { ActivityRing } from '@patricktabar/redrick-react-charts';
import '@patricktabar/redrick-react-charts/styles.css';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Charts/ActivityRing',
  component: ActivityRing,
  args: {
    label: 'Daily activity',
    segments: [
      { label: 'Move', value: 78 },
      { label: 'Exercise', value: 54, color: 'var(--rdk-chart-3)' },
      { label: 'Stand', value: 92, color: 'var(--rdk-chart-5)' },
    ],
    centerValue: '78%',
    centerLabel: 'of the goal',
  },
} satisfies Meta<typeof ActivityRing>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Concentric: Story = {};

/** A whole divided into shares: one ring, four segments, a gap between them. */
export const Donut: Story = {
  args: {
    layout: 'donut',
    centerValue: '4.2 GB',
    centerLabel: 'of 8 GB',
    segments: [
      { label: 'Media', value: 2.1 },
      { label: 'Documents', value: 1.3 },
      { label: 'Apps', value: 0.6 },
      { label: 'Other', value: 0.2 },
    ],
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-500)' }}>
      <ActivityRing {...args} size={96} />
      <ActivityRing {...args} size={140} />
      <ActivityRing {...args} size={200} thickness={26} />
    </div>
  ),
};
