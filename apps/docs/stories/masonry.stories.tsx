import { Masonry, MasonryItem } from '@patricktabar/redrick-react/masonry';
import { Tile } from '@patricktabar/redrick-react/tile';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/Masonry', component: Masonry } satisfies Meta<typeof Masonry>;
export default meta;
type Story = StoryObj<typeof meta>;

const heights = [90, 140, 110, 170, 120, 100];

export const Playground: Story = {
  args: {
    children: heights.map((height, index) => (
      <MasonryItem key={index}>
        <Tile
          title={`Card ${index + 1}`}
          description={'A card of its own height, packed into a column. '.repeat(index % 3 === 0 ? 3 : 1)}
        />
      </MasonryItem>
    )),
  },
};

export const FixedColumns: Story = {
  args: { ...Playground.args, columns: 3 },
};
