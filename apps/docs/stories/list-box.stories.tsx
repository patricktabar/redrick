import { ListBox } from '@patricktabar/redrick-react/list-box';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/ListBox', component: ListBox.Root } satisfies Meta<typeof ListBox.Root>;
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
