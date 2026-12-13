import { ListBox } from '@patricktabar/redrick-react/list-box';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Collections/ListBox', component: ListBox.Root } satisfies Meta<typeof ListBox.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const items = ['Apollo', 'Borealis', 'Cassiopeia', 'Delphinus'];

export const Playground: Story = {
  render: () => (
    <div style={{ maxWidth: 280 }}>
      <ListBox.Root
        aria-label='Projects'
        selectionMode='single'
      >
        {items.map((name, i) => (
          <ListBox.Item
            key={name}
            id={String(i + 1)}
          >
            {name}
          </ListBox.Item>
        ))}
      </ListBox.Root>
    </div>
  ),
};

export const Sections: Story = {
  render: () => (
    <div style={{ maxWidth: 280 }}>
      <ListBox.Root aria-label='Projects'>
        <ListBox.Section>
          <ListBox.SectionHeader>Active</ListBox.SectionHeader>
          <ListBox.Item id='1'>Apollo</ListBox.Item>
          <ListBox.Item id='2'>Borealis</ListBox.Item>
        </ListBox.Section>
        <ListBox.Separator />
        <ListBox.Section>
          <ListBox.SectionHeader>Archived</ListBox.SectionHeader>
          <ListBox.Item id='3'>Cassiopeia</ListBox.Item>
        </ListBox.Section>
      </ListBox.Root>
    </div>
  ),
};

/** The open quotes as a list: the section headers are the two states a person cares about. */
function ListBoxRealContent() {
  const copy = useRealCopy();
  const [first, second, third] = copy.table.rows;
  return (
    <div style={{ maxWidth: 340 }}>
      <ListBox.Root aria-label={copy.list.label}>
        <ListBox.Section>
          <ListBox.SectionHeader>{copy.list.active}</ListBox.SectionHeader>
          <ListBox.Item id='q1'>
            {first?.client} · {first?.amount}
          </ListBox.Item>
          <ListBox.Item id='q2'>
            {second?.client} · {second?.amount}
          </ListBox.Item>
        </ListBox.Section>
        <ListBox.Separator />
        <ListBox.Section>
          <ListBox.SectionHeader>{copy.list.archived}</ListBox.SectionHeader>
          <ListBox.Item id='q3'>{third?.client}</ListBox.Item>
        </ListBox.Section>
      </ListBox.Root>
    </div>
  );
}

export const RealContent: Story = { render: () => <ListBoxRealContent /> };
