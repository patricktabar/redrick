import { ScrollField } from '@patricktabar/redrick-react/scroll-field';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const meta = {
  title: 'Components/ScrollField',
  component: ScrollField,
  // `label` is required, so the stories that only render must still satisfy the type.
  args: { label: 'Rest between sets' },
} satisfies Meta<typeof ScrollField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { label: 'Rest between sets', min: 0, max: 120, step: 5, defaultValue: 60, unit: 's' },
};

/** Two fields, two units: the composition these exist for. */
export const Measures: Story = {
  render: () => {
    const Panel = () => {
      const [minutes, setMinutes] = useState(45);
      const [seconds, setSeconds] = useState(0);
      return (
        <div style={{ display: 'flex', gap: 'var(--rdk-space-200)', alignItems: 'end' }}>
          <ScrollField label='Minutes' min={0} max={90} defaultValue={minutes} onValueChange={setMinutes} unit='min' digits={2} />
          <ScrollField label='Seconds' min={0} max={55} step={5} defaultValue={seconds} onValueChange={setSeconds} unit='sec' digits={2} />
        </div>
      );
    };
    return <Panel />;
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-300)', alignItems: 'end' }}>
      <ScrollField label='Small' min={0} max={99} defaultValue={12} digits={2} />
      <ScrollField label='Medium' min={0} max={999} defaultValue={120} digits={3} />
      <ScrollField label='Large' min={0} max={9999} step={10} defaultValue={1200} digits={4} />
    </div>
  ),
};

export const Disabled: Story = {
  args: { label: 'Locked', defaultValue: 30, unit: 'min', isDisabled: true },
};
