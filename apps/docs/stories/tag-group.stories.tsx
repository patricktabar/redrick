import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/TagGroup', component: TagGroup.Root } satisfies Meta<typeof TagGroup.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <TagGroup.Root
      aria-label='Labels'
      onRemove={(keys) => console.log([...keys])}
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
