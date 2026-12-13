import { Masonry, MasonryItem } from '@patricktabar/redrick-react/masonry';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Collections/Masonry',
  component: Masonry,
  args: { children: null },
} satisfies Meta<typeof Masonry>;
export default meta;
type Story = StoryObj<typeof meta>;

const heights = [96, 152, 120, 184, 128, 108, 140, 96];

/** Cards of genuinely different heights: with equal cards a masonry is a grid. */
export const Playground: Story = {
  args: {
    children: heights.map((height, index) => (
      <MasonryItem key={index}>
        <div
          style={{
            blockSize: height,
            display: 'grid',
            placeItems: 'center',
            border: '1px solid var(--rdk-color-border-subtle)',
            borderRadius: 'var(--rdk-radius-lg)',
            background: 'var(--rdk-color-bg-surface)',
            color: 'var(--rdk-color-fg-muted)',
            fontFamily: 'var(--rdk-font-family-label-md)',
          }}
        >
          Card {index + 1}
        </div>
      </MasonryItem>
    )),
  },
};

export const FixedColumns: Story = {
  args: { ...Playground.args, columns: 3 },
};
