import { ProgressBar } from '@patricktabar/redrick-react/progress-bar';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/ProgressBar',
  component: ProgressBar,
  args: { label: 'Uploading', value: 40, showValue: true, tone: 'accent', size: 'md' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['accent', 'success', 'warning', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Indeterminate: Story = {
  args: { value: undefined, showValue: false, label: 'Syncing' },
};

export const Tones: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      <ProgressBar
        {...args}
        tone='accent'
        value={30}
      />
      <ProgressBar
        {...args}
        tone='success'
        value={100}
      />
      <ProgressBar
        {...args}
        tone='warning'
        value={70}
      />
      <ProgressBar
        {...args}
        tone='danger'
        value={95}
      />
    </div>
  ),
};
