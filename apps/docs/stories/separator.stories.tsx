import { Separator } from '@patricktabar/redrick-react/separator';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Separator', component: Separator } satisfies Meta<typeof Separator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 360 }}>
      <Separator />
      <Separator variant='strong' />
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', height: 40 }}>
      <span>Left</span>
      <Separator orientation='vertical' />
      <span>Right</span>
    </div>
  ),
};
