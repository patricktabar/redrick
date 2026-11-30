import { IconCalendar, IconCheck, IconSearch, IconX } from '@patricktabar/redrick-react';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/TagGroup', component: TagGroup.Root } satisfies Meta<typeof TagGroup.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <TagGroup.Root
      aria-label='Labels'
      onRemove={() => {}}
    >
      <TagGroup.Label>Labels</TagGroup.Label>
      <TagGroup.List>
        <TagGroup.Tag id='design'>design</TagGroup.Tag>
        <TagGroup.Tag id='tokens'>tokens</TagGroup.Tag>
        <TagGroup.Tag id='a11y'>a11y</TagGroup.Tag>
      </TagGroup.List>
    </TagGroup.Root>
  ),
};

export const Selectable: Story = {
  render: () => (
    <TagGroup.Root
      aria-label='Filters'
      selectionMode='multiple'
      defaultSelectedKeys={['open']}
    >
      <TagGroup.Label>Status</TagGroup.Label>
      <TagGroup.List>
        <TagGroup.Tag id='open'>Open</TagGroup.Tag>
        <TagGroup.Tag id='closed'>Closed</TagGroup.Tag>
        <TagGroup.Tag id='blocked'>Blocked</TagGroup.Tag>
      </TagGroup.List>
    </TagGroup.Root>
  ),
};

export const Tones: Story = {
  render: () => (
    <TagGroup.Root aria-label='Statuses'>
      <TagGroup.List>
        <TagGroup.Tag tone='success'>Paid</TagGroup.Tag>
        <TagGroup.Tag tone='warning'>Pending</TagGroup.Tag>
        <TagGroup.Tag tone='danger'>Overdue</TagGroup.Tag>
      </TagGroup.List>
    </TagGroup.Root>
  ),
};

/** Sizes come from the group; shape is a per-tag decision. Icons lead, never trail. */
export const SizesAndShapes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-400)', justifyItems: 'start' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <TagGroup.Root
          key={size}
          size={size}
          aria-label={`Tags at ${size}`}
        >
          <TagGroup.List>
            <TagGroup.Tag icon={<IconCheck />}>Paid</TagGroup.Tag>
            <TagGroup.Tag
              tone='accent'
              icon={<IconSearch />}
            >
              Design
            </TagGroup.Tag>
            <TagGroup.Tag
              tone='warning'
              icon={<IconCalendar />}
            >
              Pending
            </TagGroup.Tag>
            <TagGroup.Tag
              tone='danger'
              shape='rounded'
              icon={<IconX />}
            >
              Overdue
            </TagGroup.Tag>
          </TagGroup.List>
        </TagGroup.Root>
      ))}
    </div>
  ),
};
