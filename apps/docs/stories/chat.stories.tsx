import { Avatar } from '@patricktabar/redrick-react/avatar';
import { Bubble } from '@patricktabar/redrick-react/bubble';
import { Button } from '@patricktabar/redrick-react/button';
import { IconCopy, IconRefresh } from '@patricktabar/redrick-react/icons';
import { Message } from '@patricktabar/redrick-react/message';
import { MessageScroller } from '@patricktabar/redrick-react/message-scroller';
import { PromptInput } from '@patricktabar/redrick-react/prompt-input';
import { Status } from '@patricktabar/redrick-react/status';
import type { Meta, StoryObj } from '@storybook/react';
import { useCallback, useEffect, useRef, useState } from 'react';

const meta = {
  title: 'Content/Chat',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

interface Turn {
  id: string;
  role: 'reader' | 'agent';
  text: string;
  state: 'done' | 'streaming' | 'stopped' | 'failed';
}

const ANSWER = [
  'A thread is four decisions, not four components. ',
  'The scroller follows only while the reader is at the end; ',
  'the turn that was just sent is anchored; ',
  'the reply is a document without a bubble; ',
  'and a turn in flight says so with `aria-busy` rather than with a spinner nobody can read.',
];

const START: Turn[] = [
  { id: 't1', role: 'reader', text: 'How do I build a chat with Redrick?', state: 'done' },
  {
    id: 't2',
    role: 'agent',
    text: 'Four families: the scroller, the turn, the bubble and the composer. Ask me anything about them.',
    state: 'done',
  },
];

/**
 * The whole contract in one page: a turn that streams, a Stop that parks it, a Retry that starts it again, and
 * per-turn actions. This is the reference F7 copies — the families do the layout, the app owns the stream.
 */
function ChatDemo() {
  const [turns, setTurns] = useState<Turn[]>(START);
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const stream = useCallback(
    (id: string) => {
      clearTimers();
      setBusy(true);
      let index = 0;
      const step = () => {
        index += 1;
        setTurns((current) =>
          current.map((turn) =>
            turn.id === id ? { ...turn, text: ANSWER.slice(0, index).join(''), state: 'streaming' } : turn,
          ),
        );
        if (index < ANSWER.length) {
          timers.current.push(window.setTimeout(step, 420));
        } else {
          setBusy(false);
          setTurns((current) => current.map((turn) => (turn.id === id ? { ...turn, state: 'done' } : turn)));
        }
      };
      timers.current.push(window.setTimeout(step, 320));
    },
    [clearTimers],
  );

  const send = useCallback(
    (text: string) => {
      const ask: Turn = { id: `r${Date.now()}`, role: 'reader', text, state: 'done' };
      const answer: Turn = { id: `a${Date.now()}`, role: 'agent', text: '', state: 'streaming' };
      setTurns((current) => [...current, ask, answer]);
      stream(answer.id);
    },
    [stream],
  );

  const stop = useCallback(() => {
    clearTimers();
    setBusy(false);
    setTurns((current) =>
      current.map((turn) => (turn.state === 'streaming' ? { ...turn, state: 'stopped' } : turn)),
    );
  }, [clearTimers]);

  const retry = useCallback(
    (id: string) => {
      setTurns((current) => current.map((turn) => (turn.id === id ? { ...turn, text: '', state: 'streaming' } : turn)));
      stream(id);
    },
    [stream],
  );

  return (
    <div style={{ display: 'grid', gridTemplateRows: '1fr auto', blockSize: '100dvh', background: 'var(--rdk-color-bg-canvas)' }}>
      <MessageScroller
        label='Conversation'
        style={{ padding: 24 }}
      >
        {turns.map((turn) => (
          <MessageScroller.Item
            key={turn.id}
            anchor={turn.role === 'reader'}
          >
            <Message
              side={turn.role === 'reader' ? 'end' : 'start'}
              name={turn.role === 'agent' ? 'Redrick' : undefined}
              meta={
                turn.state === 'streaming' ? (
                  <Status tone='accent'>Streaming</Status>
                ) : turn.state === 'stopped' ? (
                  <Status tone='neutral'>Stopped</Status>
                ) : turn.state === 'failed' ? (
                  <Status tone='danger'>Failed</Status>
                ) : undefined
              }
              avatar={
                turn.role === 'agent' ? (
                  <Avatar.Root size='sm'>
                    <Avatar.Fallback>R</Avatar.Fallback>
                  </Avatar.Root>
                ) : undefined
              }
              actions={
                turn.role === 'agent' && turn.state !== 'streaming' ? (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <Button
                      emphasis='ghost'
                      size='sm'
                      isIconOnly
                      aria-label='Copy the reply'
                      onPress={() => void navigator.clipboard?.writeText(turn.text)}
                    >
                      <IconCopy />
                    </Button>
                    <Button
                      emphasis='ghost'
                      size='sm'
                      isIconOnly
                      aria-label='Generate the reply again'
                      onPress={() => retry(turn.id)}
                    >
                      <IconRefresh />
                    </Button>
                  </div>
                ) : undefined
              }
            >
              <Bubble
                variant={turn.role === 'agent' ? 'ghost' : 'tint'}
                align={turn.role === 'agent' ? 'start' : 'end'}
                fullWidth={turn.role === 'agent'}
              >
                {turn.text || (turn.state === 'streaming' ? '…' : '')}
              </Bubble>
            </Message>
          </MessageScroller.Item>
        ))}
      </MessageScroller>

      <div style={{ padding: 16, borderBlockStart: '1px solid var(--rdk-color-border-subtle)', background: 'var(--rdk-color-bg-surface)' }}>
        <PromptInput
          label='Message'
          isBusy={busy}
          onSubmit={(text) => send(text)}
          onStop={stop}
        />
      </div>
    </div>
  );
}

export const Streaming: Story = { render: () => <ChatDemo /> };
