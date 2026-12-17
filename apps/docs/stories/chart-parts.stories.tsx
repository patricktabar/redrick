import { ChartFrame, ChartTable } from '@patricktabar/redrick-react-charts';

import '@patricktabar/redrick-react-charts/styles.css';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Charts/Parts',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj;

const rows = [
  { month: 'Jan', revenue: 1200, costs: 800 },
  { month: 'Feb', revenue: 1800, costs: 900 },
  { month: 'Mar', revenue: 1400, costs: 1100 },
];

const series = [
  { key: 'revenue', label: 'Revenue' },
  { key: 'costs', label: 'Costs' },
];

/**
 * The frame a hand-built chart borrows: title, description, legend, and the `<details>` disclosure that hides the
 * numbers. The plot is whatever you put inside; the frame owns everything around it.
 */
export const Frame: Story = {
  render: () => (
    <ChartFrame
      title='Revenue vs costs'
      description='Three months, in USD'
      data={rows}
      series={series}
      xKey='month'
      xLabel='Month'
      marker='line'
    >
      <div style={{ height: 120, display: 'grid', placeItems: 'center', color: 'var(--rdk-color-fg-muted)' }}>
        the plot goes here
      </div>
    </ChartFrame>
  ),
};

/** The numbers on their own, when the picture is elsewhere — a table inside a card, a CSV preview, a report. */
export const Table: Story = {
  render: () => (
    <ChartTable caption='Revenue vs costs, three months' data={rows} series={series} xKey='month' xLabel='Month' />
  ),
};
