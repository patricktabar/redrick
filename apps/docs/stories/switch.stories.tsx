import { Switch } from '@patricktabar/redrick-react/switch';
import { CONTROL_SIZES } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: { children: 'Email notifications', size: 'md' },
  argTypes: controls({ size: CONTROL_SIZES, isDisabled: { control: 'boolean' } }),
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 12 }}>
      <Switch
        {...args}
        size='sm'
      >
        Small
      </Switch>
      <Switch
        {...args}
        size='md'
      >
        Medium
      </Switch>
    </div>
  ),
};

export const Checked: Story = { args: { defaultSelected: true } };

export const Disabled: Story = { args: { isDisabled: true } };

export const InSettingsRow: Story = {
  render: (args) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 420 }}>
      <span>Two-factor authentication</span>
      <Switch
        {...args}
        aria-label='Two-factor authentication'
      />
    </div>
  ),
};

/** Two preferences a person sets once and forgets: both need the sentence, not the verb. */
function SwitchRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
      <Switch defaultSelected>{copy.reminder}</Switch>
      <Switch>{copy.digest}</Switch>
    </div>
  );
}

export const RealContent: Story = { render: () => <SwitchRealContent /> };
