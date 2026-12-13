import { Carousel } from '@patricktabar/redrick-react/carousel';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Collections/Carousel',
  component: Carousel,
  args: { label: 'Deployment screenshots' },
} satisfies Meta<typeof Carousel>;
export default meta;
type Story = StoryObj<typeof meta>;

const Slide = ({ n }: { n: number }) => (
  <div
    style={{
      display: 'grid',
      placeItems: 'center',
      blockSize: 180,
      borderRadius: 'var(--rdk-radius-lg)',
      background: 'var(--rdk-color-bg-surface)',
      color: 'var(--rdk-color-fg-muted)',
      fontFamily: 'var(--rdk-font-family-title-sm)',
    }}
  >
    Slide {n}
  </div>
);

export const Playground: Story = {
  args: {
    children: [1, 2, 3, 4, 5].map((n) => <Slide key={n} n={n} />),
  },
};

export const TwoPerView: Story = {
  args: { ...Playground.args, slidesPerView: 2 },
};

export const Bare: Story = {
  args: { ...Playground.args, controls: false, indicators: false },
};
