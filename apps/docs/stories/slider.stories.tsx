import { Slider } from '@patricktabar/redrick-react/slider';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/Slider',
  component: Slider.Root,
  args: { defaultValue: 40, minValue: 0, maxValue: 100, step: 1 },
  argTypes: controls({
    minValue: { control: 'number' },
    maxValue: { control: 'number' },
    step: { control: 'number' },
    isDisabled: { control: 'boolean' },
  }),
} satisfies Meta<typeof Slider.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <Slider.Root
        {...args}
        aria-label='Volume'
      >
        <Slider.Label>Volume</Slider.Label>
        <Slider.Output />
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider.Root>
    </div>
  ),
};

export const Range: Story = {
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <Slider.Root
        {...args}
        aria-label='Price'
        minValue={0}
        maxValue={500}
        step={10}
        defaultValue={[100, 320]}
      >
        <Slider.Label>Price range</Slider.Label>
        <Slider.Output />
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb index={0} />
          <Slider.Thumb index={1} />
        </Slider.Track>
      </Slider.Root>
    </div>
  ),
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: Playground.render,
};

/** A deposit as a percentage, with the sentence that says when the rest is due. */
function SliderRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-100)', maxWidth: 460 }}>
      <Slider.Root
        defaultValue={0.3}
        minValue={0}
        maxValue={1}
        step={0.05}
        formatOptions={{ style: 'percent' }}
        aria-label={copy.measures.deposit.label}
      >
        <Slider.Label>{copy.measures.deposit.label}</Slider.Label>
        <Slider.Output />
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider.Root>
      <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
        {copy.measures.deposit.hint}
      </p>
    </div>
  );
}

export const RealContent: Story = { render: () => <SliderRealContent /> };
