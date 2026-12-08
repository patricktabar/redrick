import { SplitView } from '@patricktabar/redrick-react/split-view';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/SplitView',
  component: SplitView,
  parameters: { layout: 'fullscreen' },
  args: { label: 'Resize panels', children: [null, null] },
} satisfies Meta<typeof SplitView>;
export default meta;
type Story = StoryObj<typeof meta>;

const Pane = ({ side }: { side: string }) => (
  <div style={{ padding: 'var(--rdk-space-300)', blockSize: '100%', background: 'var(--rdk-color-bg-surface)' }}>
    {side}
  </div>
);

export const Playground: Story = {
  render: () => (
    <div style={{ blockSize: 320 }}>
      <SplitView label='Resize panels'>
        <Pane side='List' />
        <Pane side='Detail' />
      </SplitView>
    </div>
  ),
};

export const NarrowLeft: Story = {
  render: () => (
    <div style={{ blockSize: 320 }}>
      <SplitView
        label='Resize panels'
        defaultValue={20}
        min={15}
        max={40}
      >
        <Pane side='Navigation' />
        <Pane side='Content' />
      </SplitView>
    </div>
  ),
};
