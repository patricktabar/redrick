import { Slider } from '@patricktabar/redrick-react/slider';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Slider',
  component: Slider.Root,
  args: { defaultValue: 40, minValue: 0, maxValue: 100, step: 1 },
  argTypes: { minValue: { control: 'number' }, maxValue: { control: 'number' }, step: { control: 'number' } },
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
