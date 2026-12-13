import { Meter, METER_SIZES, METER_TONES } from '@patricktabar/redrick-react/meter';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Feedback & status/Meter',
  component: Meter,
  args: { label: 'Storage', value: 62, maxValue: 100, showValue: true, size: 'md' },
  argTypes: controls({
    tone: METER_TONES,
    size: METER_SIZES,
    showValue: { control: 'boolean' },
    label: { type: 'ReactNode' },
  }),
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

/** A budget, not a progress: the meter shows how much of what was approved is already committed. */
function MeterRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-100)', maxWidth: 460 }}>
      <Meter
        label={copy.measures.budget.label}
        value={copy.measures.budget.value}
        maxValue={copy.measures.budget.max}
        showValue
        formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      />
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        {copy.measures.budget.description}
      </p>
    </div>
  );
}

export const RealContent: Story = { render: () => <MeterRealContent /> };
