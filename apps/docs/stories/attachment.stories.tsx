import { Attachment, type AttachmentState } from '@patricktabar/redrick-react/attachment';
import { IconFile } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Attachment',
  component: Attachment,
  args: { name: 'research-summary.pdf', meta: 'PDF · 2.4 MB', icon: <IconFile />, onRemove: () => {} },
} satisfies Meta<typeof Attachment>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The five states, in the order a file moves through them. */
export const States: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', justifyItems: 'start' }}>
      {(['idle', 'uploading', 'processing', 'error', 'done'] as AttachmentState[]).map((state) => (
        <Attachment
          {...args}
          key={state}
          state={state}
          meta={
            state === 'uploading' ? 'Uploading · 64%'
              : state === 'processing' ? 'Reading the document…'
              : state === 'error' ? 'Upload failed · retry'
              : state === 'idle' ? 'Ready to send'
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
      <Attachment {...args} size='sm' name='notes.md' meta='4 KB' />
      <Attachment {...args} />
    </div>
  ),
};

export const Images: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--rdk-space-200)' }}>
      <Attachment name='screenshot.png' meta='PNG · 840 KB' thumbnail='https://i.pravatar.cc/64?img=15' />
      <Attachment name='diagram.jpg' meta='JPG · 1.1 MB' thumbnail='https://i.pravatar.cc/64?img=32' />
    </div>
  ),
};
