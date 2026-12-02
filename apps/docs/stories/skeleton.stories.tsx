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

/** Circles stand in for faces: one shape at every size, never a rounded rectangle pretending. */
export const Circles: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-300)' }}>
        {['16px', '24px', '32px', '48px'].map((size) => (
          <Skeleton
            key={size}
            shape='circle'
            size={size}
          />
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--rdk-space-200)', maxWidth: 280 }}>
        <Skeleton
          shape='circle'
          size='32px'
        />
        <div style={{ display: 'grid', gap: 'var(--rdk-space-100)', flex: 1 }}>
          <Skeleton width='45%' />
          <Skeleton width='70%' />
        </div>
      </div>
    </div>
  ),
};
