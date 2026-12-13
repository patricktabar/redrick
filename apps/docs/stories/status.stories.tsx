import { Status, STATUS_SIZES, STATUS_TONES } from '@patricktabar/redrick-react/status';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Feedback & status/Status',
  component: Status,
  argTypes: controls({
    tone: STATUS_TONES,
    size: STATUS_SIZES,
    pulse: { control: 'boolean', description: 'A breathing dot, for something that is being watched right now.' },
    label: { type: 'ReactNode' },
  }),
} satisfies Meta<typeof Status>;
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
      <Status
        size='sm'
        tone='success'
      >
        Small
      </Status>
      <Status tone='success'>Medium</Status>
    </div>
  ),
};

/** Three states with the sentence that qualifies them, not a single word. */
function StatusRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
      <Status tone='success'>{copy.project.status}</Status>
      <Status
        tone='warning'
        pulse
      >
        {copy.practice.next}
      </Status>
      <Status tone='danger'>{copy.tags[2]}</Status>
    </div>
  );
}

export const RealContent: Story = { render: () => <StatusRealContent /> };
