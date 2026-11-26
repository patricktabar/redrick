import { Keyboard } from '@patricktabar/redrick-react/keyboard';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Keyboard',
  component: Keyboard,
  args: { children: 'K', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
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
