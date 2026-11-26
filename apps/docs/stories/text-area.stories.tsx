import { TextArea } from '@patricktabar/redrick-react/text-area';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/TextArea',
  component: TextArea.Root,
  args: { isDisabled: false, isRequired: false, isInvalid: false },
  argTypes: {
    isDisabled: { control: 'boolean' },
    isRequired: { control: 'boolean' },
    isInvalid: { control: 'boolean' },
  },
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
