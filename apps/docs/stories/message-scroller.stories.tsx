import { useEffect, useRef, useState } from 'react';
import { MessageScroller } from '@patricktabar/redrick-react/message-scroller';
import { Message } from '@patricktabar/redrick-react/message';
import { Bubble } from '@patricktabar/redrick-react/bubble';
import { Avatar } from '@patricktabar/redrick-react/avatar';
import { Button } from '@patricktabar/redrick-react/button';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/MessageScroller',
  component: MessageScroller,
  parameters: { layout: 'centered' },
  args: { children: null },
} satisfies Meta<typeof MessageScroller>;
export default meta;
type Story = StoryObj<typeof meta>;

type Turn = { id: number; role: 'user' | 'agent'; text: string };

const REPLY =
  'Audit logs come with the Business plan and above. They are kept for 400 days and can be exported from Settings → Logs, either as JSON or as NDJSON for a log pipeline. On Starter the retention is seven days, which is not enough for an audit.';

const seed: Turn[] = [
  { id: 1, role: 'user', text: 'Which plan includes audit logs?' },
  { id: 2, role: 'agent', text: 'Business and above.' },
  { id: 3, role: 'user', text: 'And how long are they kept?' },
  { id: 4, role: 'agent', text: '400 days on Business, 7 days on Starter.' },
  { id: 5, role: 'user', text: 'Can I export them nightly?' },
  { id: 6, role: 'agent', text: 'Yes — JSON or NDJSON from Settings → Logs.' },
];

const AgentAvatar = () => (
  <Avatar.Root size='sm'>
    <Avatar.Fallback>RA</Avatar.Fallback>
  </Avatar.Root>
);

/** A thread that streams: press Send, then scroll up while it writes. */
function StreamingThread() {
  {
    const [turns, setTurns] = useState<Turn[]>(seed);
    const [streaming, setStreaming] = useState(false);
    const timer = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

    const send = () => {
      if (streaming) return;
      const userId = Date.now();
      setTurns((current) => [...current, { id: userId, role: 'user', text: 'Write me a summary of the retention policy.' }]);
      const agentId = userId + 1;
      setTurns((current) => [...current, { id: agentId, role: 'agent', text: '' }]);
      setStreaming(true);
      let index = 0;
      timer.current = setInterval(() => {
        index += 3;
        const slice = REPLY.slice(0, index);
        setTurns((current) => current.map((turn) => (turn.id === agentId ? { ...turn, text: slice } : turn)));
        if (index >= REPLY.length) {
          if (timer.current) clearInterval(timer.current);
          setStreaming(false);
        }
      }, 40);
    };

    return (
      <div style={{ display: 'grid', gap: 'var(--rdk-space-250)', inlineSize: 460 }}>
        <div style={{ blockSize: 360, overflow: 'hidden', border: '1px solid var(--rdk-color-border-subtle)', borderRadius: 'var(--rdk-radius-lg)', padding: 'var(--rdk-space-300)', background: 'var(--rdk-color-bg-surface)' }}>
          <MessageScroller label='Conversation'>
            {turns.map((turn) =>
              turn.role === 'user' ? (
                <MessageScroller.Item key={turn.id} anchor>
                  <Message side='end'>
                    <Bubble align='end' variant='tint'>{turn.text}</Bubble>
                  </Message>
                </MessageScroller.Item>
              ) : (
                <MessageScroller.Item key={turn.id}>
                  <Message name='Research Assistant' meta='now' avatar={<AgentAvatar />}>
                    <Bubble variant='ghost' fullWidth>{turn.text || '…'}</Bubble>
                  </Message>
                </MessageScroller.Item>
              ),
            )}
          </MessageScroller>
        </div>
        <Button onPress={send} isDisabled={streaming}>{streaming ? 'Writing…' : 'Send'}</Button>
      </div>
    );
  }
}

export const Streaming: Story = { render: () => <StreamingThread /> };

/** A short thread that never overflows: no jump button, nothing to follow. */
export const Short: Story = {
  render: () => (
    <div style={{ blockSize: 300, inlineSize: 420 }}>
      <MessageScroller label='Conversation' hideJumpButton>
        <MessageScroller.Item>
          <Message side='end'>
            <Bubble align='end' variant='tint'>Hello.</Bubble>
          </Message>
        </MessageScroller.Item>
        <MessageScroller.Item>
          <Message name='Research Assistant' avatar={<AgentAvatar />}>
            <Bubble variant='ghost' fullWidth>Hi — what are we looking at?</Bubble>
          </Message>
        </MessageScroller.Item>
      </MessageScroller>
    </div>
  ),
};
