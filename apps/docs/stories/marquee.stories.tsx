import { Marquee } from '@patricktabar/redrick-react/marquee';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Marquee', component: Marquee } satisfies Meta<typeof Marquee>;
export default meta;
type Story = StoryObj<typeof meta>;

const Word = ({ children }: { children: string }) => (
  <span style={{ color: 'var(--rdk-color-fg-muted)', fontFamily: 'var(--rdk-font-family-label-md)' }}>
    {children}
  </span>
);

export const Playground: Story = {
  args: {
    children: (
      <>
        <Word>Apollo · production</Word>
        <Word>Comet · staging</Word>
        <Word>Orion · preview</Word>
        <Word>Vega · production</Word>
        <Word>Lyra · staging</Word>
      </>
    ),
  },
};

export const Fast: Story = {
  args: { ...Playground.args, duration: 12 },
};

export const Reverse: Story = {
  args: { ...Playground.args, duration: 18, reverse: true },
};
