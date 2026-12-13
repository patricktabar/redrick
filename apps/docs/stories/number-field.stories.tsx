import { NumberField } from '@patricktabar/redrick-react/number-field';
import { CONTROL_SIZES } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/NumberField',
  component: NumberField.Root,
  args: { defaultValue: 2, minValue: 0, maxValue: 10, isDisabled: false },
  argTypes: controls({
    size: CONTROL_SIZES,
    minValue: { control: 'number' },
    maxValue: { control: 'number' },
    step: { control: 'number' },
    isDisabled: { control: 'boolean' },
  }),
} satisfies Meta<typeof NumberField.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <NumberField.Root {...args}>
      <NumberField.Label>Quantity</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement slot='decrement'>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment slot='increment'>+</NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  ),
};

export const WithDescription: Story = {
  render: (args) => (
    <NumberField.Root {...args}>
      <NumberField.Label>Seats</NumberField.Label>
      <NumberField.Group>
        <NumberField.Decrement slot='decrement'>−</NumberField.Decrement>
        <NumberField.Input />
        <NumberField.Increment slot='increment'>+</NumberField.Increment>
      </NumberField.Group>
      <NumberField.Description>Billed monthly per seat.</NumberField.Description>
    </NumberField.Root>
  ),
};

export const Invalid: Story = {
  args: { isInvalid: true, defaultValue: 12 },
  render: (args) => (
    <NumberField.Root {...args}>
      <NumberField.Label>Seats</NumberField.Label>
      <NumberField.Group>
        <NumberField.Input />
      </NumberField.Group>
      <NumberField.Error>Maximum 10 seats on this plan.</NumberField.Error>
    </NumberField.Root>
  ),
};

/** A quantity with a unit that matters: the hint explains what the number is used for. */
function NumberFieldRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ maxWidth: 320 }}>
      <NumberField.Root
        defaultValue={42}
        minValue={1}
        maxValue={200}
      >
        <NumberField.Label>{copy.inputs.units.label}</NumberField.Label>
        <NumberField.Group>
          <NumberField.Decrement slot='decrement'>−</NumberField.Decrement>
          <NumberField.Input />
          <NumberField.Increment slot='increment'>+</NumberField.Increment>
        </NumberField.Group>
        <NumberField.Description>{copy.inputs.units.hint}</NumberField.Description>
      </NumberField.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <NumberFieldRealContent /> };
