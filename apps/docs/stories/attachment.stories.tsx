import { useEffect, useRef, useState } from 'react';
import { Attachment, type AttachmentState } from '@patricktabar/redrick-react/attachment';
import { Button } from '@patricktabar/redrick-react/button';
import { DropZone, FileTrigger } from '@patricktabar/redrick-react/file-trigger';
import { IconFile } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Content/Attachment',
  component: Attachment,
  args: {
    name: 'research-summary.pdf',
    meta: 'PDF · 2.4 MB',
    icon: <IconFile />,
    onRemove: () => {},
    onRetry: () => {},
  },
} satisfies Meta<typeof Attachment>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The five states, in the order a file moves through them. Error carries Retry beside Remove. */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', justifyItems: 'start' }}>
      {(['idle', 'uploading', 'processing', 'error', 'done'] as AttachmentState[]).map((state) => (
        <Attachment
          {...args}
          key={state}
          state={state}
          meta={
            state === 'uploading'
              ? 'Uploading · 64%'
              : state === 'processing'
                ? 'Reading the document…'
                : state === 'error'
                  ? 'Upload failed'
                  : state === 'idle'
                    ? 'Ready to send'
                    : 'PDF · 2.4 MB'
          }
        />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-200)', alignItems: 'center' }}>
      <Attachment
        {...args}
        size='sm'
        name='notes.md'
        meta='4 KB'
      />
      <Attachment {...args} />
    </div>
  ),
};

export const Images: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-200)' }}>
      <Attachment
        name='screenshot.png'
        meta='PNG · 840 KB'
        thumbnail='https://i.pravatar.cc/64?img=15'
      />
      <Attachment
        name='diagram.jpg'
        meta='JPG · 1.1 MB'
        thumbnail='https://i.pravatar.cc/64?img=32'
      />
    </div>
  ),
};

type QueueItem = {
  id: string;
  name: string;
  size: number;
  state: AttachmentState;
  progress: number;
  /** A file whose name starts with `fail` fails at the end of its upload, so the error path is reachable. */
  fail?: boolean;
};

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const metaFor = (item: QueueItem) => {
  if (item.state === 'uploading') return `Uploading · ${item.progress}%`;
  if (item.state === 'processing') return 'Processing…';
  if (item.state === 'error') return 'Upload failed';
  if (item.state === 'idle') return `${formatSize(item.size)} · ready to send`;
  return formatSize(item.size);
};

const SEED: QueueItem[] = [
  { id: 'seed-1', name: 'brand-guide.pdf', size: 2_400_000, state: 'done', progress: 100 },
  { id: 'seed-2', name: 'launch-deck.pptx', size: 8_100_000, state: 'uploading', progress: 64 },
  { id: 'seed-3', name: 'hero-shot.png', size: 1_150_000, state: 'error', progress: 38 },
  { id: 'seed-4', name: 'notes.md', size: 4_200, state: 'idle', progress: 0 },
];

/**
 * DropZone / FileTrigger → a queue of Attachment rows. The request is simulated here; in an app the
 * uploader owns the progress events and the queue state, and `Attachment` only draws it.
 */
function UploadQueue() {
  const [items, setItems] = useState<QueueItem[]>(SEED);
  const nextId = useRef(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setItems((current) =>
        current.map((item) => {
          if (item.state === 'uploading') {
            const progress = Math.min(100, item.progress + 12);
            return progress >= 100 ? { ...item, progress: 100, state: 'processing' as const } : { ...item, progress };
          }
          if (item.state === 'processing') {
            return { ...item, state: item.fail ? ('error' as const) : ('done' as const) };
          }
          return item;
        }),
      );
    }, 350);
    return () => window.clearInterval(timer);
  }, []);

  const addFiles = (files: FileList | File[] | null) => {
    if (!files) return;
    const next: QueueItem[] = Array.from(files).map((file) => ({
      id: `file-${nextId.current++}`,
      name: file.name,
      size: file.size,
      state: 'uploading',
      progress: 0,
      fail: file.name.toLowerCase().startsWith('fail'),
    }));
    if (next.length) setItems((current) => [...current, ...next]);
  };

  const patch = (id: string, changes: Partial<QueueItem>) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  const drop = (id: string) => setItems((current) => current.filter((item) => item.id !== id));

  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)', maxInlineSize: 460 }}>
      <DropZone.Root
        onDrop={async (event) => {
          const files = await Promise.all(
            event.items.filter((item) => item.kind === 'file').map((item) => item.getFile()),
          );
          addFiles(files);
        }}
      >
        <DropZone.Label>Drop files to upload</DropZone.Label>
        <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
          or pick them from your computer
        </span>
        <FileTrigger
          allowsMultiple
          onSelect={(files) => addFiles(files)}
        >
          <Button
            emphasis='outline'
            size='sm'
          >
            Browse files
          </Button>
        </FileTrigger>
      </DropZone.Root>

      {items.length ? (
        <ul
          aria-label='Upload queue'
          style={{
            display: 'grid',
            gap: 'var(--rdk-space-150)',
            listStyle: 'none',
            margin: 0,
            padding: 0,
          }}
        >
          {items.map((item) => (
            <li key={item.id}>
              <Attachment
                name={item.name}
                meta={metaFor(item)}
                state={item.state}
                icon={<IconFile />}
                onRetry={() => patch(item.id, { state: 'uploading', progress: 0 })}
                onCancel={() => drop(item.id)}
                onRemove={() => drop(item.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
          Nothing queued yet. Drop a file above, or name one starting with “fail” to see the error row.
        </span>
      )}
    </div>
  );
}

/** The queue recipe: pick or drop files, watch states and progress, retry a failure, remove a row. */
export const Queue: Story = { render: () => <UploadQueue /> };
