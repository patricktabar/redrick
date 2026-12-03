import { Status } from '@patricktabar/redrick-react/status';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Status', component: Status } satisfies Meta<typeof Status>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { tone: 'success', children: 'Operational' },
};

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-150)' }}>
      <Status tone='success'>Operational</Status>
      <Status tone='warning'>Degraded performance</Status>
      <Status tone='danger'>Major outage</Status>
      <Status tone='accent'>Maintenance in progress</Status>
      <Status tone='neutral'>Unknown</Status>
    </div>
  ),
};

/** A watched thing breathes; a settled thing does not. */
export const Live: Story = {
  args: { tone: 'success', pulse: true, children: 'Live' },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-150)' }}>
      <Status size='sm' tone='success'>Small</Status>
      <Status tone='success'>Medium</Status>
    </div>
  ),
};
