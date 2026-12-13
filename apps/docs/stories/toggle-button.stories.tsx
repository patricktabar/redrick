import {
  ToggleButton,
  ToggleButtonGroup,
  TOGGLE_BUTTON_EMPHASES,
  TOGGLE_BUTTON_SIZES,
  TOGGLE_BUTTON_TONES,
} from '@patricktabar/redrick-react/toggle-button';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/ToggleButton',
  component: ToggleButton,
  args: { children: 'Bold', emphasis: 'outline', tone: 'neutral', size: 'md' },
  argTypes: controls({
    emphasis: TOGGLE_BUTTON_EMPHASES,
    tone: TOGGLE_BUTTON_TONES,
    size: TOGGLE_BUTTON_SIZES,
    isDisabled: { control: 'boolean' },
  }),
} satisfies Meta<typeof ToggleButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Selected: Story = { args: { defaultSelected: true } };

export const Group: Story = {
  render: (args) => (
    <ToggleButtonGroup
      selectionMode='single'
      aria-label='Text alignment'
      defaultSelectedKeys={['left']}
    >
      <ToggleButton
        {...args}
        id='left'
      >
        Left
      </ToggleButton>
      <ToggleButton
        {...args}
        id='center'
      >
        Center
      </ToggleButton>
      <ToggleButton
        {...args}
        id='right'
      >
        Right
      </ToggleButton>
    </ToggleButtonGroup>
  ),
};

export const Multi: Story = {
  render: (args) => (
    <ToggleButtonGroup
      selectionMode='multiple'
      aria-label='Formatting'
    >
      <ToggleButton
        {...args}
        id='b'
        defaultSelected
      >
        Bold
      </ToggleButton>
      <ToggleButton
        {...args}
        id='i'
      >
        Italic
      </ToggleButton>
    </ToggleButtonGroup>
  ),
};

export const Disabled: Story = { args: { isDisabled: true } };

/** A pill track with pill segments: one form through the whole control. */
export const Pill: Story = {
  render: () => (
    <ToggleButtonGroup
      aria-label='Range'
      selectionMode='single'
      defaultSelectedKeys={['7d']}
      shape='pill'
    >
      <ToggleButton id='24h'>24h</ToggleButton>
      <ToggleButton id='7d'>7 days</ToggleButton>
      <ToggleButton id='30d'>30 days</ToggleButton>
    </ToggleButtonGroup>
  ),
};

/** The three states of a queue as a filter: one on, two off, real words. */
function ToggleButtonRealContent() {
  const copy = useRealCopy();
  return (
    <ToggleButtonGroup
      selectionMode='single'
      aria-label={copy.list.label}
      defaultSelectedKeys={['t0']}
    >
      {copy.toggles.map((label, index) => (
        <ToggleButton
          key={label}
          id={`t${index}`}
        >
          {label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export const RealContent: Story = { render: () => <ToggleButtonRealContent /> };
