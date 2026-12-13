import { GridList } from '@patricktabar/redrick-react/grid-list';
import type { Meta, StoryObj } from '@storybook/react';
import { useRealCopy } from './real-copy.tsx';

const meta = { title: 'Collections/GridList', component: GridList.Root } satisfies Meta<typeof GridList.Root>;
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

/** The documents of a site as a grid: three tiles with a date and an amount, the widths real labels need. */
function GridListRealContent() {
  const copy = useRealCopy();
  return (
    <GridList.Root
      aria-label={copy.grid.label}
      selectionMode='single'
    >
      {copy.page.tiles.map((tile, index) => (
        <GridList.Item
          key={tile.title}
          id={`doc-${index}`}
          textValue={tile.title}
        >
          <div style={{ display: 'grid', gap: 2 }}>
            <span>{tile.title}</span>
            <span style={{ color: 'var(--rdk-color-fg-muted)', fontSize: 'var(--rdk-font-size-body-sm)' }}>
              {tile.meta}
            </span>
          </div>
        </GridList.Item>
      ))}
    </GridList.Root>
  );
}

export const RealContent: Story = { render: () => <GridListRealContent /> };
