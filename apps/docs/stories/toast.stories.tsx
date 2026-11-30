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
