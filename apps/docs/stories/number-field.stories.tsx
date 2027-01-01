import { NumberField } from '@patricktabar/redrick-react/number-field';
import { CONTROL_SIZES, FIELD_SHAPES, FIELD_SURFACES } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Forms/NumberField',
  component: NumberField.Root,
  args: { defaultValue: 2, minValue: 0, maxValue: 10, isDisabled: false, shape: 'rounded', surface: 'solid' },
  argTypes: controls({
    size: CONTROL_SIZES,
    shape: FIELD_SHAPES,
    surface: FIELD_SURFACES,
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

/** The number row takes a pill corner and a glass fill when it floats over content. */
export const ShapeAndSurface: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ position: 'relative', blockSize: '100vh', padding: 'var(--rdk-space-400)', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          gridAutoRows: '1fr',
          gap: 'var(--rdk-space-200)',
          padding: 'var(--rdk-space-400)',
        }}
      >
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            style={{
              borderRadius: 'var(--rdk-radius-sm)',
              background: index % 2 === 0 ? 'var(--rdk-tone-accent-subtle)' : 'var(--rdk-color-bg-surface)',
            }}
          />
        ))}
      </div>
      <div style={{ position: 'relative', maxWidth: 240 }}>
        <NumberField.Root
          shape='pill'
          surface='glass'
          defaultValue={2}
          minValue={0}
          maxValue={10}
        >
          <NumberField.Label>Seats</NumberField.Label>
          <NumberField.Group>
            <NumberField.Decrement slot='decrement'>−</NumberField.Decrement>
            <NumberField.Input />
            <NumberField.Increment slot='increment'>+</NumberField.Increment>
          </NumberField.Group>
        </NumberField.Root>
      </div>
    </div>
  ),
};
