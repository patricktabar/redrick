import { Keyboard, KEYBOARD_SIZES } from '@patricktabar/redrick-react/keyboard';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Components/Keyboard',
  component: Keyboard,
  args: { children: 'K', size: 'md' },
  argTypes: controls({ size: KEYBOARD_SIZES }),
} satisfies Meta<typeof Keyboard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Shortcuts: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Keyboard {...args}>⌘ K</Keyboard>
      <Keyboard {...args}>⌘ ⇧ P</Keyboard>
      <Keyboard {...args}>Esc</Keyboard>
    </div>
  ),
};

/** A shortcut next to what it does, at the size a help row uses. */
function KeyboardRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-200)' }}>
      <Keyboard>{copy.keys.combo}</Keyboard>
      <span>{copy.keys.action}</span>
    </div>
  );
}

export const RealContent: Story = { render: () => <KeyboardRealContent /> };
