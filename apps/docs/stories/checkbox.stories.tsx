import { Checkbox, CheckboxGroup } from '@patricktabar/redrick-react/checkbox';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { children: 'Email me about releases', size: 'md' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    isDisabled: { control: 'boolean' },
    isIndeterminate: { control: 'boolean' },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Selected: Story = { args: { defaultSelected: true } };

export const Indeterminate: Story = { args: { isIndeterminate: true, children: 'Some channels selected' } };

export const Group: Story = {
  render: () => (
    <CheckboxGroup
      aria-label='Notification channels'
      style={{ display: 'grid', gap: 8 }}
    >
      <Checkbox defaultSelected>Email</Checkbox>
      <Checkbox>SMS</Checkbox>
      <Checkbox>Push</Checkbox>
    </CheckboxGroup>
  ),
};

export const Disabled: Story = { args: { isDisabled: true } };

/** A consent sentence and a preference: the two checkboxes a quote form actually has. */
function CheckboxRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', maxWidth: 620 }}>
      <Checkbox defaultSelected>{copy.consent}</Checkbox>
      <Checkbox>{copy.reminder}</Checkbox>
    </div>
  );
}

export const RealContent: Story = { render: () => <CheckboxRealContent /> };
