import { Checkbox, CheckboxGroup } from '@patricktabar/redrick-react/checkbox';
import { CONTROL_SIZES } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { children: 'Email me about releases', size: 'md' },
  argTypes: controls({
    size: CONTROL_SIZES,
    isDisabled: { control: 'boolean' },
    isIndeterminate: { control: 'boolean' },
  }),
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

/** The three sizes, checked and unchecked: the tick has to hold its centre at 14, 16 and 20px. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div
          key={size}
          style={{ display: 'flex', gap: 'var(--rdk-space-400)', alignItems: 'center' }}
        >
          <Checkbox
            size={size}
            defaultSelected
          >
            {size} checkbox
          </Checkbox>
          <Checkbox size={size}>{size} unchecked</Checkbox>
          <Checkbox
            size={size}
            isIndeterminate
          >
            {size} mixed
          </Checkbox>
        </div>
      ))}
    </div>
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
