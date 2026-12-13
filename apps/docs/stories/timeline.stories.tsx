import { TimelineList, TIMELINE_TONES } from '@patricktabar/redrick-react/timeline';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';

const meta = {
  title: 'Components/Timeline',
  // The item is the part with a tone; the list only owns the time column.
  component: TimelineList.Item,
  args: { title: 'Deployed' },
  argTypes: controls({
    tone: TIMELINE_TONES,
    title: { type: 'ReactNode' },
    description: { type: 'ReactNode' },
    time: { type: 'ReactNode' },
    actor: { type: 'ReactNode' },
    isLast: { control: 'boolean' },
    icon: { type: 'ReactNode' },
  }),
} satisfies Meta<typeof TimelineList.Item>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <TimelineList.Root>
      <TimelineList.Item
        time='14:02'
        title='Detected'
        description='Availability check failed in eu-west-1.'
        actor='monitoring'
        tone='danger'
      />
      <TimelineList.Item
        time='14:05'
        title='Incident opened'
        description='Paged the on-call engineer.'
        actor='Ada Lovelace'
        tone='warning'
      />
      <TimelineList.Item
        time='14:11'
        title='Mitigated'
        description='Rolled back to v2.13.2; the queue began to drain.'
        actor='Grace Hopper'
        tone='accent'
      />
      <TimelineList.Item
        time='14:26'
        title='Resolved'
        description='Error rate back under 0.1% for ten minutes.'
        actor='Ada Lovelace'
        tone='success'
        isLast
      />
    </TimelineList.Root>
  ),
};

/** Inline time, for a narrow panel where a time column would squeeze the text. */
export const Inline: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <TimelineList.Root timePosition='inline'>
        <TimelineList.Item
          title='Opened'
          description='14:05 · Ada Lovelace'
          tone='warning'
        />
        <TimelineList.Item
          title='Mitigated'
          description='14:11 · Grace Hopper'
          tone='accent'
        />
        <TimelineList.Item
          title='Resolved'
          description='14:26 · Ada Lovelace'
          tone='success'
          isLast
        />
      </TimelineList.Root>
    </div>
  ),
};
