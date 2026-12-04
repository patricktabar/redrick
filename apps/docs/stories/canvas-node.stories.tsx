import { CanvasNode } from '@patricktabar/redrick-react/canvas-node';
import { Badge } from '@patricktabar/redrick-react/badge';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/CanvasNode',
  component: CanvasNode,
  parameters: { layout: 'centered' },
  args: { title: 'Process data', description: 'Transform input', status: 'running' },
} satisfies Meta<typeof CanvasNode>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { children: 'Validating 1,234 records and applying business rules.', footer: <Badge size='2xs'>1.2s</Badge> },
};

/** Three states on one board: idle, running, failed. */
export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-500)' }}>
      <CanvasNode title='Start' description='Triggered by the user' status='done' />
      <CanvasNode title='Process data' description='Transform input' status='running' footer={<Badge size='2xs'>running</Badge>} />
      <CanvasNode title='Decision point' description='Route by condition' status='error'>status === 'valid'</CanvasNode>
    </div>
  ),
};

/** The handles are slots: a flow engine puts its own into them, a static diagram leaves them plain. */
export const Handles: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-800)', alignItems: 'center' }}>
      <CanvasNode title='Fetch' description='read the row' input={<span />} output={<span />} />
      <CanvasNode title='Transform' description='map the shape' input={<span />} output={<span />} selected />
    </div>
  ),
};
