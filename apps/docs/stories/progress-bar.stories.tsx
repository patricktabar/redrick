import { ProgressBar, PROGRESS_SIZES, PROGRESS_TONES } from '@patricktabar/redrick-react/progress-bar';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Feedback & status/ProgressBar',
  component: ProgressBar,
  args: { label: 'Uploading', value: 40, showValue: true, tone: 'accent', size: 'md' },
  argTypes: controls({
    tone: PROGRESS_TONES,
    size: PROGRESS_SIZES,
    showValue: { control: 'boolean' },
    label: { type: 'ReactNode' },
  }),
} satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Indeterminate: Story = {
  args: { value: undefined, showValue: false, label: 'Syncing' },
};

/**
 * The four tones, each labelled with its own name: a Tones story whose bars all say "Uploading" documents
 * the colours and hides the vocabulary — the reader cannot tell which bar is `warning` and which `danger`.
 */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      {(
        [
          ['accent', 30],
          ['success', 100],
          ['warning', 70],
          ['danger', 95],
        ] as const
      ).map(([tone, value]) => (
        <ProgressBar
          {...args}
          key={tone}
          tone={tone}
          label={tone}
          value={value}
        />
      ))}
    </div>
  ),
};

/** Progress with the sentence that says what «68%» actually means on site. */
function ProgressBarRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-100)', maxWidth: 460 }}>
      <ProgressBar
        label={copy.measures.done.label}
        value={copy.measures.done.value}
        showValue
      />
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        {copy.measures.done.description}
      </p>
    </div>
  );
}

export const RealContent: Story = { render: () => <ProgressBarRealContent /> };
