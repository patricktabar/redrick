import { MetricsCard } from '@patricktabar/redrick-react/metrics-card';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/MetricsCard',
  component: MetricsCard,
  // `label` and `value` are required, so the story that only renders must still satisfy the type.
  args: { label: 'Deployments', value: '1,284' },
} satisfies Meta<typeof MetricsCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    label: 'Deployments',
    value: '1,284',
    delta: { value: '+12.4%', tone: 'success', direction: 'up' },
    comparison: 'vs. last 30 days',
  },
};

export const Row: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'var(--rdk-space-300)' }}>
      <MetricsCard
        label='Deployments'
        value='1,284'
        delta={{ value: '+12.4%', tone: 'success', direction: 'up' }}
        comparison='vs. last 30 days'
      />
      <MetricsCard
        label='p95 latency'
        value='248'
        unit='ms'
        delta={{ value: '−18ms', tone: 'success', direction: 'down' }}
        comparison='vs. last 30 days'
      />
      <MetricsCard
        label='Failed builds'
        value='7'
        delta={{ value: '+3', tone: 'danger', direction: 'up' }}
        comparison='vs. last 30 days'
      />
    </div>
  ),
};

/** The number without a comparison is a number without a question. */
export const Plain: Story = {
  args: { label: 'Environments', value: '4' },
};

/** A slot for whatever needs the width: a sparkline, a breakdown, a legend. */
export const WithSlot: Story = {
  args: {
    label: 'Requests',
    value: '84.2',
    unit: 'k/min',
    delta: { value: '+4.1%', tone: 'success', direction: 'up' },
    comparison: 'vs. last hour',
    children: (
      <div
        style={{
          blockSize: 40,
          borderRadius: 'var(--rdk-radius-sm)',
          background:
            'linear-gradient(to top, var(--rdk-tone-accent-subtle), color-mix(in oklab, var(--rdk-color-accent-bg) 40%, transparent))',
        }}
      />
    ),
  },
};
