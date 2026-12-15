import { Card } from '@patricktabar/redrick-react/card';
import { Grid, GRID_GAPS } from '@patricktabar/redrick-react/grid';
import type { Meta, StoryObj } from '@storybook/react';
import { controls } from './controls.ts';

const meta = {
  title: 'Layout/Grid',
  component: Grid,
  parameters: { layout: 'fullscreen' },
  args: { minColumn: '14rem', gap: 'md', align: 'stretch' },
  argTypes: controls({
    minColumn: { control: 'text', description: 'The narrowest a column may be; the grid fits as many as it can.' },
    gap: GRID_GAPS,
    maxColumns: { control: 'number', min: 1, max: 8 },
    columns: { control: 'number', min: 1, max: 8, description: 'An exact count, for the cases that must not reflow.' },
  }),
} satisfies Meta<typeof Grid>;
export default meta;
type Story = StoryObj<typeof meta>;

const ITEMS = Array.from({ length: 7 }, (_, index) => index);

const Box = ({ index }: { index: number }) => (
  <Card tone='surface' padding='md'>
    <Card.Body>
      <p style={{ margin: 0, fontFamily: 'var(--rdk-font-family-title-md)' }}>Item {index + 1}</p>
      <p style={{ margin: '4px 0 0', fontFamily: 'var(--rdk-font-family-body-sm)', color: 'var(--rdk-color-fg-muted)' }}>
        As many as fit, equal widths, one gap.
      </p>
    </Card.Body>
  </Card>
);

export const Playground: Story = {
  render: (args) => (
    <div style={{ padding: 24 }}>
      <Grid {...args}>
        {ITEMS.map((index) => (
          <Box key={index} index={index} />
        ))}
      </Grid>
    </div>
  ),
};

/** The same seven items at four widths of column: the layout decides, not a breakpoint. */
export const MinColumns: Story = {
  render: () => (
    <div style={{ padding: 24, display: 'grid', gap: 24 }}>
      {['180px', '14rem', '280px', '360px'].map((minColumn) => (
        <section key={minColumn}>
          <p style={{ margin: '0 0 8px', fontFamily: 'var(--rdk-font-family-label-sm)', color: 'var(--rdk-color-fg-muted)' }}>
            minColumn {minColumn}
          </p>
          <Grid minColumn={minColumn}>
            {ITEMS.slice(0, 4).map((index) => (
              <Box key={index} index={index} />
            ))}
          </Grid>
        </section>
      ))}
    </div>
  ),
};

/** Capped at three, and fixed at four: the two escape hatches. */
export const CapAndFixed: Story = {
  render: () => (
    <div style={{ padding: 24, display: 'grid', gap: 24 }}>
      <section>
        <p style={{ margin: '0 0 8px', fontFamily: 'var(--rdk-font-family-label-sm)', color: 'var(--rdk-color-fg-muted)' }}>
          maxColumns 3
        </p>
        <Grid maxColumns={3}>
          {ITEMS.map((index) => (
            <Box key={index} index={index} />
          ))}
        </Grid>
      </section>
      <section>
        <p style={{ margin: '0 0 8px', fontFamily: 'var(--rdk-font-family-label-sm)', color: 'var(--rdk-color-fg-muted)' }}>
          columns 4
        </p>
        <Grid columns={4}>
          {ITEMS.slice(0, 8).map((index) => (
            <Box key={index} index={index} />
          ))}
        </Grid>
      </section>
    </div>
  ),
};
