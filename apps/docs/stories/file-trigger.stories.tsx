import { Button } from '@patricktabar/redrick-react/button';
import { DropZone, FileTrigger } from '@patricktabar/redrick-react/file-trigger';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Components/FileTrigger', component: FileTrigger } satisfies Meta<typeof FileTrigger>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <FileTrigger
      acceptedFileTypes={['image/*']}
      allowsMultiple
      onSelect={() => {}}
    >
      <Button>Choose images</Button>
    </FileTrigger>
  ),
};

export const DropZoneStory: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <DropZone.Root onDrop={() => {}}>
        <DropZone.Label>Drop files here</DropZone.Label>
        <span>or use the button below</span>
        <FileTrigger onSelect={() => {}}>
          <Button emphasis='outline'>Browse files</Button>
        </FileTrigger>
      </DropZone.Root>
    </div>
  ),
};

/** The attachment step: a drop zone that says what it accepts, and the file that is already in it. */
function FileTriggerRealContent() {
  const copy = useRealCopy();
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', maxWidth: 460 }}>
      <DropZone.Root onDrop={() => {}}>
        <DropZone.Label>{copy.files.label}</DropZone.Label>
        <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
          {copy.files.hint}
        </span>
        <FileTrigger onSelect={() => {}}>
          <Button emphasis='outline'>{copy.files.browse}</Button>
        </FileTrigger>
      </DropZone.Root>
      <p style={{ margin: 0, fontSize: 'var(--rdk-font-size-body-sm)' }}>
        {copy.files.name} · {copy.files.size}
      </p>
    </div>
  );
}

export const RealContent: Story = { render: () => <FileTriggerRealContent /> };
