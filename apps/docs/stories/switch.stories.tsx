import { Switch } from '@patricktabar/redrick-react/switch';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: { children: 'Email notifications', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] }, isDisabled: { control: 'boolean' } },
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
