import { FloatingPanel } from '@patricktabar/redrick-react/floating-panel';
import { Button } from '@patricktabar/redrick-react/button';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/FloatingPanel',
  component: FloatingPanel,
  parameters: { layout: 'fullscreen' },
  args: { title: 'Deploy log' },
} satisfies Meta<typeof FloatingPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

const Body = () => (
  <div style={{ display: 'grid', gap: 'var(--rdk-space-100)' }}>
    <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>
      14:02 Build started · 14:04 Tests passed · 14:06 Promoted to preview.
    </p>
    <Button emphasis='ghost' size='sm'>Open full log</Button>
  </div>
);

export const Playground: Story = {
  args: { children: <Body /> },
};

/** Glass: the panel hovers over a page that keeps being read underneath. */
export const Glass: Story = {
  args: { children: <Body />, surface: 'glass' },
  render: (args) => (
    <div style={{ blockSize: '100vh', padding: 'var(--rdk-space-400)', display: 'grid', gap: 'var(--rdk-space-200)' }}>
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          style={{
            padding: 'var(--rdk-space-200)',
            borderRadius: 'var(--rdk-radius-sm)',
            background: index % 2 === 0 ? 'var(--rdk-tone-accent-subtle)' : 'var(--rdk-color-bg-surface)',
            color: 'var(--rdk-color-fg-muted)',
            fontFamily: 'var(--rdk-font-family-label-md)',
            fontSize: 'var(--rdk-font-size-label-md)',
          }}
        >
          Pipeline step {index + 1} · running
        </div>
      ))}
      <FloatingPanel
        {...args}
        defaultPosition={{ x: 300, y: 120 }}
      />
    </div>
  ),
};
