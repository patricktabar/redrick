import { ScrollArea } from '@patricktabar/redrick-react/scroll-area';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/ScrollArea',
  component: ScrollArea,
  args: { maxHeight: '160px', orientation: 'vertical' },
  argTypes: { orientation: { control: 'inline-radio', options: ['vertical', 'horizontal', 'both'] } },
} satisfies Meta<typeof ScrollArea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <ScrollArea {...args}>
        {Array.from({ length: 24 }, (_, i) => (
          <p
            key={i}
            style={{ margin: '8px 0' }}
          >
            Row {i + 1}
          </p>
        ))}
      </ScrollArea>
    </div>
  ),
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal', maxHeight: 'auto' },
  render: (args) => (
    <ScrollArea {...args}>
      <div style={{ display: 'flex', gap: 12, width: 'max-content' }}>
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            style={{ width: 120, height: 80, background: 'var(--rdk-color-bg-sunken)' }}
          />
        ))}
      </div>
    </ScrollArea>
  ),
};
