import { TextArea } from '@patricktabar/redrick-react/text-area';
import { CONTROL_SIZES } from '@patricktabar/redrick-react';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Forms/TextArea',
  component: TextArea.Root,
  args: { isDisabled: false, isRequired: false, isInvalid: false },
  argTypes: controls({
    size: CONTROL_SIZES,
    isDisabled: { control: 'boolean' },
    isRequired: { control: 'boolean' },
    isInvalid: { control: 'boolean' },
  }),
} satisfies Meta<typeof TextArea.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <TextArea.Root
      {...args}
      style={{ maxWidth: 420 }}
    >
      <TextArea.Label>Notes</TextArea.Label>
      <TextArea.Control
        rows={4}
        placeholder='Anything we should know?'
      />
    </TextArea.Root>
  ),
};

export const WithDescription: Story = {
  render: (args) => (
    <TextArea.Root
      {...args}
      style={{ maxWidth: 420 }}
    >
      <TextArea.Label>Internal note</TextArea.Label>
      <TextArea.Control rows={3} />
      <TextArea.Description>Visible to your team only.</TextArea.Description>
    </TextArea.Root>
  ),
};

export const Invalid: Story = {
  args: { isInvalid: true },
  render: (args) => (
    <TextArea.Root
      {...args}
      style={{ maxWidth: 420 }}
    >
      <TextArea.Label>Notes</TextArea.Label>
      <TextArea.Control
        rows={3}
        defaultValue='Too long...'
      />
      <TextArea.Error>Keep it under 500 characters.</TextArea.Error>
    </TextArea.Root>
  ),
};

export const Disabled: Story = {
  args: { isDisabled: true },
  render: (args) => (
    <TextArea.Root
      {...args}
      style={{ maxWidth: 420 }}
    >
      <TextArea.Label>Archived note</TextArea.Label>
      <TextArea.Control
        rows={3}
        defaultValue='Read only.'
      />
    </TextArea.Root>
  ),
};

/** Site notes with the counter: the text is long enough that the limit is a real constraint. */
function TextAreaRealContent() {
  const copy = useRealCopy();
  return (
    <TextArea.Root
      defaultValue={copy.notes.value}
      maxLength={400}
    >
      <TextArea.Label>{copy.notes.label}</TextArea.Label>
      <TextArea.Control rows={5} />
      <TextArea.Description>{copy.notes.hint}</TextArea.Description>
      <TextArea.Count />
    </TextArea.Root>
  );
}

export const RealContent: Story = { render: () => <TextAreaRealContent /> };

/** `autoResize` grows with the text where the engine has `field-sizing`, and keeps `rows` where it does not. */
export const AutoResize: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxInlineSize: 420 }}>
      <TextArea.Root autoResize>
        <TextArea.Label>Prompt</TextArea.Label>
        <TextArea.Control rows={2} placeholder='Type a few lines: the box grows instead of scrolling' />
        <TextArea.Description>Two rows to start, taller as you write.</TextArea.Description>
      </TextArea.Root>
      <TextArea.Root>
        <TextArea.Label>Fixed for comparison</TextArea.Label>
        <TextArea.Control rows={2} placeholder='This one stays two rows and scrolls' />
      </TextArea.Root>
    </div>
  ),
};
