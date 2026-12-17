import { Button } from '@patricktabar/redrick-react/button';
import { DropZone, FileInput, FileTrigger } from '@patricktabar/redrick-react/file-trigger';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Forms/FileTrigger', component: FileTrigger } satisfies Meta<typeof FileTrigger>;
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
/**
 * The field, not the trigger: this one has a `name` and submits.
 *
 * The area is the label and the drop target; the input is hidden from the eye and present in the form.
 */
export const FileInputStory: Story = {
  render: () => (
    <form
      style={{ maxWidth: 420 }}
      onSubmit={(event) => {
        event.preventDefault();
        const file = new FormData(event.currentTarget).get('file');
        // eslint-disable-next-line no-console
        console.log('would post:', file instanceof File ? `${file.name} (${file.size} bytes)` : 'nothing yet');
      }}
    >
      <FileInput label='Import a quote' name='file' accept='.csv,.xlsx'>
        <strong>Drop a CSV here</strong>
        <span>or click to choose one — it posts with the form</span>
      </FileInput>
      <Button type='submit' emphasis='outline' style={{ marginBlockStart: 'var(--rdk-space-200)' }}>
        Import
      </Button>
    </form>
  ),
};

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
