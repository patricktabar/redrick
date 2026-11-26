import { Button } from '@patricktabar/redrick-react/button';
import { DropZone, FileTrigger } from '@patricktabar/redrick-react/file-trigger';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/FileTrigger', component: FileTrigger } satisfies Meta<typeof FileTrigger>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <FileTrigger
      acceptedFileTypes={['image/*']}
      allowsMultiple
      onSelect={(files) => console.log(files?.length ?? 0)}
    >
      <Button>Choose images</Button>
    </FileTrigger>
  ),
};

export const DropZoneStory: Story = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <DropZone.Root onDrop={async (e) => console.log(e.items.length)}>
        <DropZone.Label>Drop files here</DropZone.Label>
        <span>or use the button below</span>
        <FileTrigger onSelect={(f) => console.log(f?.length ?? 0)}>
          <Button emphasis='outline'>Browse files</Button>
        </FileTrigger>
      </DropZone.Root>
    </div>
  ),
};
