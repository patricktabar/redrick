import { GridList } from '@patricktabar/redrick-react/grid-list';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/GridList', component: GridList.Root } satisfies Meta<typeof GridList.Root>;
export default meta;
type Story = StoryObj<typeof meta>;

const projects = ['Apollo', 'Borealis', 'Cassiopeia', 'Delphinus', 'Eridanus'];

export const Playground: Story = {
  render: () => (
    <GridList.Root
      aria-label='Projects'
      selectionMode='single'
    >
      {projects.map((p, i) => (
        <GridList.Item
          key={p}
          id={String(i + 1)}
        >
          {p}
        </GridList.Item>
      ))}
    </GridList.Root>
  ),
};

export const Sections: Story = {
  render: () => (
    <GridList.Root aria-label='Projects'>
      <GridList.Section>
        <GridList.SectionHeader>Active</GridList.SectionHeader>
        <GridList.Item id='1'>Apollo</GridList.Item>
        <GridList.Item id='2'>Borealis</GridList.Item>
      </GridList.Section>
      <GridList.Section>
        <GridList.SectionHeader>Archived</GridList.SectionHeader>
        <GridList.Item id='3'>Cassiopeia</GridList.Item>
      </GridList.Section>
    </GridList.Root>
  ),
};
