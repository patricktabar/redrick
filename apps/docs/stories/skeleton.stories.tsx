import { Skeleton } from '@patricktabar/redrick-react/skeleton';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Feedback & status/Skeleton', component: Skeleton } satisfies Meta<typeof Skeleton>;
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

/** The shape of a quote card while it loads: the title line, the amount, two lines of context. */
function SkeletonRealContent() {
  const copy = useRealCopy();
  return (
    <div
      aria-busy='true'
      style={{
        display: 'grid',
        gap: 'var(--rdk-space-150)',
        maxWidth: 420,
        padding: 'var(--rdk-space-300)',
        border: '1px solid var(--rdk-color-border-subtle)',
        borderRadius: 'var(--rdk-radius-lg)',
      }}
    >
      <Skeleton width='45%' height='14px' />
      <Skeleton width='30%' height='30px' />
      <Skeleton lines={2} width='85%' />
      <span style={{ position: 'absolute', inlineSize: 1, blockSize: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
        {copy.loading.card}
      </span>
    </div>
  );
}

export const RealContent: Story = { render: () => <SkeletonRealContent /> };
