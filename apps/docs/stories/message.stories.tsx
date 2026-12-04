import { Message } from '@patricktabar/redrick-react/message';
import { Bubble } from '@patricktabar/redrick-react/bubble';
import { Avatar } from '@patricktabar/redrick-react/avatar';
import { ActionButton } from '@patricktabar/redrick-react/action-button';
import { Badge } from '@patricktabar/redrick-react/badge';
import { IconCopy, IconMore } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Message',
  component: Message,
  // `children` is required on Message, so it belongs in meta: a story that only passes `render` still has
  // to satisfy the args type.
  args: { name: 'Ada Lovelace', meta: '14:02', children: <Bubble>A single turn.</Bubble> },
} satisfies Meta<typeof Message>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { children: <Bubble>I checked the registry output and removed the stale route.</Bubble> },
};

/** A thread: the reader on the right without a bubble frame, the agent on the left with its steps. */
export const Thread: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', inlineSize: 480 }}>
      <Message side='end'>
        <Bubble align='end' variant='tint'>Which plan includes audit logs, and for how long?</Bubble>
      </Message>

      <Message
        name='Research Assistant'
        meta='14:02'
        avatar={<Avatar.Root size='sm'><Avatar.Fallback>RA</Avatar.Fallback></Avatar.Root>}
        actions={
          <>
            <ActionButton size='sm' label='Copy reply' icon={<IconCopy />} />
            <ActionButton size='sm' label='More actions' icon={<IconMore />} />
          </>
        }
      >
        <Bubble variant='ghost' fullWidth>
          Audit logs come with the Business plan and above. They are kept for 400 days and can be exported
          from Settings → Logs.
        </Bubble>
        <div style={{ display: 'flex', gap: 'var(--rdk-space-100)', marginBlockStart: 'var(--rdk-space-150)' }}>
          <Badge tone='success' size='xs'>Verified</Badge>
          <Badge size='xs'>docs.pricing</Badge>
        </div>
      </Message>

      <Message side='end'>
        <Bubble align='end' variant='tint'>And on Starter?</Bubble>
      </Message>

      <Message
        name='Research Assistant'
        meta='14:03'
        avatar={<Avatar.Root size='sm'><Avatar.Fallback>RA</Avatar.Fallback></Avatar.Root>}
      >
        <Bubble variant='danger'>Retention on Starter is 7 days — not enough for an audit.</Bubble>
      </Message>
    </div>
  ),
};
