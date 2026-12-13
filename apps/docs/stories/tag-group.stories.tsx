import { IconCalendar, IconCheck, IconSearch, IconX } from '@patricktabar/redrick-react';
import { TagGroup, TAG_SHAPES, TAG_SIZES, TAG_TONES } from '@patricktabar/redrick-react/tag-group';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';
import { useRealCopy } from './real-copy.tsx';

const meta = {
  title: 'Collections/TagGroup',
  // `Tag` carries the tone and shape; the root only owns the group. Point the docs table at the part
  // whose vocabulary a reader is looking for.
  component: TagGroup.Tag,
  args: { children: 'design' },
  argTypes: controls({
    tone: TAG_TONES,
    shape: TAG_SHAPES,
    size: TAG_SIZES,
    icon: { type: 'ReactNode' },
    avatar: { type: 'ReactNode' },
    textValue: { type: 'string' },
  }),
} satisfies Meta<typeof TagGroup.Tag>;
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

const people = [
  { id: 'ada', name: 'Ada Lovelace', img: 'https://i.pravatar.cc/64?img=12' },
  { id: 'grace', name: 'Grace Hopper', img: 'https://i.pravatar.cc/64?img=45' },
  { id: 'alan', name: 'Alan Turing', img: 'https://i.pravatar.cc/64?img=33' },
  { id: 'edsger', name: 'Edsger Dijkstra', img: 'https://i.pravatar.cc/64?img=8' },
  { id: 'barbara', name: 'Barbara Liskov', img: 'https://i.pravatar.cc/64?img=32' },
  { id: 'ken', name: 'Ken Thompson', img: 'https://i.pravatar.cc/64?img=15' },
];

/** People, not labels: the face is the identity, and the row folds at a count instead of a width. */
export const Assignees: Story = {
  render: () => (
    <TagGroup.Root aria-label='Assignees'>
      <TagGroup.Label>Assignees</TagGroup.Label>
      <TagGroup.List maxItems={4}>
        {people.map((person) => (
          <TagGroup.Tag
            key={person.id}
            id={person.id}
            textValue={person.name}
            avatar={
              <img
                src={person.img}
                alt=''
              />
            }
          >
            {person.name}
          </TagGroup.Tag>
        ))}
      </TagGroup.List>
    </TagGroup.Root>
  ),
};

/** The states of a practice, with the tones the product gives them. */
function TagGroupRealContent() {
  const copy = useRealCopy();
  const tones = ['accent', 'success', 'danger', 'neutral', 'warning'] as const;
  return (
    <TagGroup.Root aria-label={copy.table.caption}>
      <TagGroup.List>
        {copy.tags.map((tag, index) => (
          <TagGroup.Tag
            key={tag}
            id={tag}
            tone={tones[index]}
          >
            {tag}
          </TagGroup.Tag>
        ))}
      </TagGroup.List>
    </TagGroup.Root>
  );
}

export const RealContent: Story = { render: () => <TagGroupRealContent /> };
