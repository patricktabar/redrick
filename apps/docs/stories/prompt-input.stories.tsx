import { useState } from 'react';
import { PromptInput } from '@patricktabar/redrick-react/prompt-input';
import { Attachment } from '@patricktabar/redrick-react/attachment';
import { ActionButton } from '@patricktabar/redrick-react/action-button';
import { IconFile, IconPlus } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/PromptInput',
  component: PromptInput,
  args: { onSubmit: () => {}, label: 'Message' },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof PromptInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div style={{ inlineSize: 460 }}>
      <PromptInput {...args} />
    </div>
  ),
};

/** Attachments above the field, an extra action beside Send. */
export const WithAttachments: Story = {
  render: (args) => (
    <div style={{ inlineSize: 460 }}>
      <PromptInput
        {...args}
        attachments={
          <>
            <Attachment name='spec.pdf' meta='PDF · 320 KB' icon={<IconFile />} onRemove={() => {}} size='sm' state='idle' />
            <Attachment name='notes.md' meta='MD · 4 KB' icon={<IconFile />} onRemove={() => {}} size='sm' state='idle' />
          </>
        }
      >
        <ActionButton size='sm' label='Attach a file' icon={<IconPlus />} />
      </PromptInput>
    </div>
  ),
};

/** While the agent writes, the send button is Stop. */
function BusyComposer(args: React.ComponentProps<typeof PromptInput>) {
  {
    const [busy, setBusy] = useState(true);
    return (
      <div style={{ display: 'grid', gap: 'var(--rdk-space-200)', inlineSize: 460 }}>
        <PromptInput
          {...args}
          isBusy={busy}
          onStop={() => setBusy(false)}
          onSubmit={() => setBusy(true)}
        />
        <span style={{ color: 'var(--rdk-color-fg-subtle)', fontSize: 12 }}>
          Press Stop to return to the idle composer.
        </span>
      </div>
    );
  }
}

export const Busy: Story = { render: (args) => <BusyComposer {...args} /> };
