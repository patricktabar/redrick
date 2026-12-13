import { Timer } from '@patricktabar/redrick-react/timer';
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';

const meta = {
  title: 'Feedback & status/Timer',
  component: Timer,
  // `duration` is required, so the stories that only render must still satisfy the type.
  args: { duration: 90 },
} satisfies Meta<typeof Timer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { duration: 90, label: 'Rest timer' },
};

/** Counting down, with a progress line that moves once per tick rather than per frame. */
export const Running: Story = {
  args: { duration: 30, label: 'Recording', autoStart: true },
};

/** The end is announced once; the digits themselves are not a live region. */
export const Finished: Story = {
  render: () => {
    const Panel = () => {
      const [done, setDone] = useState(false);
      return (
        <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
          <Timer duration={3} label='Deploy window' onComplete={() => setDone(true)} />
          <p style={{ margin: 0, color: 'var(--rdk-color-fg-muted)' }}>{done ? 'Window closed.' : ''}</p>
        </div>
      );
    };
    return <Panel />;
  },
};

export const DigitsOnly: Story = {
  args: { duration: 125, controls: false, progress: false, size: 'lg' },
};
