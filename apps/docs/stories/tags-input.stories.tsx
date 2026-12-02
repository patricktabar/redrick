import { TagsInput } from '@patricktabar/redrick-react/tags-input';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/TagsInput', component: TagsInput } satisfies Meta<typeof TagsInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    label: 'Reviewers',
    placeholder: 'Type a name, then Enter',
    description: 'Enter or a comma adds a tag; Backspace on an empty field removes the last one.',
    defaultValue: ['Ada Lovelace', 'Grace Hopper'],
  },
};

/** A maximum, and a field that says so instead of swallowing the keystroke. */
export const WithMax: Story = {
  args: {
    label: 'Topics',
    max: 3,
    defaultValue: ['infra', 'dx'],
    description: 'Up to three topics.',
  },
};

export const Invalid: Story = {
  args: {
    label: 'Environment names',
    defaultValue: ['prod'],
    isInvalid: true,
    errorMessage: 'prod is reserved — pick another name.',
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-300)', maxWidth: 420 }}>
      <TagsInput size='sm' label='Small' defaultValue={['one']} />
      <TagsInput size='md' label='Medium' defaultValue={['one', 'two']} />
      <TagsInput size='lg' label='Large' defaultValue={['one']} />
    </div>
  ),
};
