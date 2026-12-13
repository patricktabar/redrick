import { Button } from '@patricktabar/redrick-react/button';
import {
  createToaster,
  showPromiseToast,
  showToast,
  Toast,
  ToastQueue,
  TOAST_TONES,
  type ToastContent,
} from '@patricktabar/redrick-react/toast';
import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';
import { useMemo } from 'react';

const meta = { title: 'Feedback & status/Toast' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: 3 });

export const Playground: Story = {
  render: () => (
    <>
      <Toast queue={queue} />
      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={() => queue.add({ title: 'Invoice sent', description: 'INV-1042' })}>Send</Button>
        <Button
          emphasis='outline'
          onClick={() => queue.add({ title: 'Saved', tone: 'success' }, { timeout: 4000 })}
        >
          Save
        </Button>
        <Button
          emphasis='outline'
          tone='danger'
          onClick={() => queue.add({ title: 'Upload failed', description: 'Try again', tone: 'danger' })}
        >
          Fail
        </Button>
      </div>
    </>
  ),
};

export const WithTimeout: Story = {
  render: () => {
    const q = new ToastQueue<ToastContent>({ maxVisibleToasts: 2 });
    return (
      <>
        <Toast queue={q} />
        <Button onClick={() => q.add({ title: 'Copied to clipboard' }, { timeout: 3000 })}>Copy</Button>
      </>
    );
  },
};

/** More toasts than the stack keeps visible: the oldest fold behind a counter and unfold on hover. */
export const Stacked: Story = {
  render: () => {
    const q = new ToastQueue<ToastContent>({ maxVisibleToasts: 8 });
    const push = (index: number) => {
      q.add({
        title: ['Upload complete', 'Saved', 'Invoice sent', 'Deploy queued', 'Sync failed'][index % 5]!,
        description: index % 2 === 0 ? 'Handled by the queue' : undefined,
        tone: (['success', 'neutral', 'accent', 'success', 'danger'] as const)[index % 5]!,
      });
    };
    return (
      <>
        <button
          type='button'
          onClick={() => push(Date.now() % 5)}
        >
          Send a toast
        </button>
        <Toast
          queue={q}
          maxVisible={2}
        />
      </>
    );
  },
};

/** Glass toasts over content: the tone survives as a tint, the page stays visible behind the blur. */
export const Glass: Story = {
  render: () => {
    const q = new ToastQueue<ToastContent>({ maxVisibleToasts: 6 });
    const push = (tone: ToastContent['tone'], title: string, description?: string) =>
      q.add({ title, description, tone });
    return (
      <div
        style={{
          // Full-bleed, because toasts are fixed: they only sit over the pattern if it is the page.
          position: 'fixed',
          inset: 0,
          padding: 'var(--rdk-space-500)',
          background:
            'linear-gradient(135deg, var(--rdk-color-accent-4), transparent 55%), repeating-linear-gradient(90deg, var(--rdk-color-neutral-3) 0 14px, transparent 14px 28px)',
        }}
      >
        <div style={{ display: 'flex', gap: 'var(--rdk-space-200)', flexWrap: 'wrap' }}>
          <button
            type='button'
            onClick={() => push('success', 'Upload complete', '3 files · 12 MB')}
          >
            Success
          </button>
          <button
            type='button'
            onClick={() => push('danger', 'Deploy failed', 'Build exited with code 1')}
          >
            Failure
          </button>
          <button
            type='button'
            onClick={() => push('neutral', 'Invoice sent', 'INV-1042')}
          >
            Neutral
          </button>
        </div>
        <Toast
          queue={q}
          variant='glass'
        />
      </div>
    );
  },
};

/**
 * The queue lives at module scope: a queue created inside render is a new queue on every render, so a
 * click adds to a queue the mounted region is not listening to and nothing appears.
 */
const undoQueue = new ToastQueue<ToastContent>({ maxVisibleToasts: 3 });
let deleted = 0;
const actionOnlyQueue = new ToastQueue<ToastContent>({ maxVisibleToasts: 3 });

/** Undo is an action whose handler reverses the change; the toast still dismisses itself on its own. */
export const Undo: Story = {
  render: () => {
    return (
      <>
        <Toast queue={undoQueue} />
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            tone='danger'
            onClick={() => {
              deleted += 1;
              showToast(undoQueue, {
                title: `Deleted ${deleted} invoice${deleted === 1 ? '' : 's'}`,
                tone: 'danger',
                action: { label: 'Undo', onAction: () => (deleted -= 1) },
              });
            }}
          >
            Delete
          </Button>
          <Button
            emphasis='outline'
            onClick={() =>
              showToast(undoQueue, {
                title: 'Sync paused',
                description: 'Resumes when the connection returns',
                tone: 'warning',
                action: { label: 'Retry now', onAction: () => undefined },
              })
            }
          >
            Action, no close
          </Button>
        </div>
      </>
    );
  },
};

/** `hideCloseButton` leaves the action as the only exit: use it for decisions, not for news. */
export const ActionOnly: Story = {
  render: () => {
    return (
      <>
        <Toast
          queue={actionOnlyQueue}
          hideCloseButton
        />
        <Button
          onClick={() =>
            showToast(
              actionOnlyQueue,
              {
                title: 'New version available',
                description: 'Reload to get the update',
                action: { label: 'Reload', onAction: () => undefined },
              },
              { timeout: 8000 },
            )
          }
        >
          Update
        </Button>
      </>
    );
  },
};

/** Two toasters, two queues, two regions: the app owns the store, the system only gives it a shape. */
const billing = createToaster({ timeout: 5000 });
const workspace = createToaster({ timeout: 8000 });

export const Toaster: Story = {
  render: () => (
    <>
      <billing.View />
      <workspace.View />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => billing.success('Invoice paid', 'INV-1042 · $1,400')}>Billing success</Button>
        <Button
          emphasis='outline'
          onClick={() => billing.error('Card declined', 'Use another method')}
        >
          Billing error
        </Button>
        <Button
          emphasis='outline'
          onClick={() => workspace.show({ title: 'Workspace renamed', tone: 'accent' })}
        >
          Workspace toast (8s)
        </Button>
        <Button
          emphasis='ghost'
          onClick={() => billing.dismissAll()}
        >
          Clear billing
        </Button>
      </div>
    </>
  ),
};

/** The countdown on either edge; bottom is the default. */
const progressQueue = new ToastQueue<ToastContent>({ maxVisibleToasts: 2 });

function ProgressDemo({ placement }: { placement: 'top' | 'bottom' }) {
  useEffect(() => {
    progressQueue.clear();
    showToast(
      progressQueue,
      {
        title: 'Deleted 1 invoice',
        description: 'Undo within 8 seconds',
        tone: 'danger',
        action: { label: 'Undo', onAction: () => undefined },
      },
      { timeout: 8000 },
    );
  }, [placement]);
  return (
    <Toast
      queue={progressQueue}
      showProgress
      progressPlacement={placement}
    />
  );
}

export const ProgressBottom: Story = { render: () => <ProgressDemo placement='bottom' /> };
export const ProgressTop: Story = { render: () => <ProgressDemo placement='top' /> };

/** A promise holds the toast: spinner while it runs, then the answer, in the danger tone if it failed. */
const PromiseDemo = () => {
  const [queue] = useState(() => new ToastQueue<ToastContent>({ maxVisibleToasts: 2 }));

  const run = (fails: boolean) => {
    const work = new globalThis.Promise<string>((resolve, reject) =>
      setTimeout(() => (fails ? reject(new Error('Network down')) : resolve('Apollo')), 1200),
    );
    showPromiseToast(queue, work, {
      loading: 'Deploying to production…',
      success: (value) => ({ title: `Deployed ${value}`, description: 'Took 1.2s', tone: 'success' }),
      error: () => ({
        title: "Couldn't deploy",
        description: 'Network down — try again.',
        action: { label: 'Retry', onAction: () => run(false) },
      }),
    }).catch(() => {});
  };

  return (
    <>
      <div style={{ display: 'flex', gap: 'var(--rdk-space-200)' }}>
        <button
          className='rdk-button'
          data-emphasis='solid'
          onClick={() => run(false)}
        >
          Deploy (succeeds)
        </button>
        <button
          className='rdk-button'
          data-emphasis='outline'
          onClick={() => run(true)}
        >
          Deploy (fails)
        </button>
      </div>
      <Toast
        queue={queue}
        aria-label='Notifications'
      />
    </>
  );
};

/* `Promise` would shadow the built-in inside this module — the first version constructed a Story. */
export const PromiseToast: Story = { render: () => <PromiseDemo /> };

/**
 * A real toast with an undo: the send that can still be taken back. It is raised on mount and never times
 * out, so the screenshot pass sees the sentence, not an empty corner.
 */
function ToastRealContent() {
  const copy = useRealCopy();
  const queue = useMemo(() => new ToastQueue<ToastContent>({ maxVisibleToasts: 2 }), []);
  useEffect(() => {
    showToast(
      queue,
      {
        title: copy.toast.title,
        description: copy.toast.body,
        tone: 'success',
        action: { label: copy.toast.action, onAction: () => queue.clear() },
      },
      { timeout: null },
    );
  }, [queue, copy]);
  return <Toast queue={queue} />;
}

export const RealContent: Story = { render: () => <ToastRealContent /> };

/** Every tone the content can carry. The controls table has no `tone` row because a toast's tone lives on
 * the queued content, not on the region; this story is where the vocabulary is visible. */
export const Tones: Story = {
  render: () => {
    const q = new ToastQueue<ToastContent>({ maxVisibleToasts: 6 });
    return (
      <>
        <Toast
          queue={q}
          maxVisible={6}
        />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {TOAST_TONES.map((tone) => (
            <Button
              key={tone}
              emphasis='outline'
              onClick={() => q.add({ title: tone, description: 'Tap another tone to compare.', tone })}
            >
              {tone}
            </Button>
          ))}
        </div>
      </>
    );
  },
};
