import { Button } from '@patricktabar/redrick-react/button';
import { Toast, ToastQueue, type ToastContent } from '@patricktabar/redrick-react/toast';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Toast' } satisfies Meta;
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
