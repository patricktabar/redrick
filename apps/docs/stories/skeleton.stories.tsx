import { Skeleton } from '@patricktabar/redrick-react/skeleton';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Skeleton', component: Skeleton } satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Paragraph: Story = { args: { lines: 4 } };

export const Card: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, maxWidth: 320 }}>
      <Skeleton
        height='120px'
        radius='surface'
      />
      <Skeleton lines={2} />
    </div>
  ),
};

export const Avatar: Story = { args: { width: '40px', height: '40px', radius: 'pill' } };
