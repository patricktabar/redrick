import { Radio, RadioGroup } from '@patricktabar/redrick-react/radio';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/Radio',
  component: Radio,
  args: { children: 'Monthly billing', value: 'monthly', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, isDisabled: { control: 'boolean' } },
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <RadioGroup
      aria-label='Billing period'
      defaultValue='monthly'
    >
      <Radio
        {...args}
        value='monthly'
      >
        Monthly
      </Radio>
      <Radio
        {...args}
        value='yearly'
      >
        Yearly (save 20%)
      </Radio>
    </RadioGroup>
  ),
};

export const Selected: Story = {
  render: (args) => (
    <RadioGroup
      aria-label='Billing period'
      defaultValue='yearly'
    >
      <Radio
        {...args}
        value='yearly'
      >
        Yearly (save 20%)
      </Radio>
    </RadioGroup>
  ),
};

export const Disabled: Story = { args: { isDisabled: true } };

export const InCard: Story = {
  render: () => (
    <RadioGroup
      aria-label='Plan'
      defaultValue='team'
      style={{ display: 'grid', gap: 10, maxWidth: 360 }}
    >
      <label
        style={{
          display: 'flex',
          gap: 10,
          padding: 12,
          border: '1px solid var(--rdk-color-border-default)',
          borderRadius: 8,
        }}
      >
        <Radio value='solo'>Solo — 1 seat</Radio>
      </label>
      <label
        style={{
          display: 'flex',
          gap: 10,
          padding: 12,
          border: '1px solid var(--rdk-tone-accent-border)',
          borderRadius: 8,
        }}
      >
        <Radio value='team'>Team — 5 seats</Radio>
      </label>
    </RadioGroup>
  ),
};

/** Payment methods, each with the clause that makes it different from the others. */
function RadioRealContent() {
  const copy = useRealCopy();
  return (
    <RadioGroup
      aria-label={copy.payment.label}
      defaultValue='p0'
    >
      {copy.payment.options.map((option, index) => (
        <Radio
          key={option}
          value={`p${index}`}
        >
          {option}
        </Radio>
      ))}
    </RadioGroup>
  );
}

export const RealContent: Story = { render: () => <RadioRealContent /> };
