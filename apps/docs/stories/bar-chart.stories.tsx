import { BarChart, ReferenceLine } from '@patricktabar/redrick-react-charts';

import '@patricktabar/redrick-react-charts/styles.css';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Charts/BarChart',
  component: BarChart,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const monthly = [
  { month: 'Jan', revenue: 1200, costs: 800 },
  { month: 'Feb', revenue: 1800, costs: 900 },
  { month: 'Mar', revenue: 1400, costs: 1100 },
  { month: 'Apr', revenue: 2100, costs: 1200 },
  { month: 'May', revenue: 2400, costs: 1300 },
  { month: 'Jun', revenue: 2200, costs: 1250 },
];

const money = (value: number) => `$${value.toLocaleString('en-US')}`;

const series = [
  { key: 'revenue', label: 'Revenue', format: money },
  { key: 'costs', label: 'Costs', format: money },
];

export const Bars: Story = {
  args: {
    title: 'Revenue vs costs',
    description: 'Grouped by month',
    data: monthly,
    series,
    xKey: 'month',
    xLabel: 'Month',
  },
};

export const Stacked: Story = {
  args: {
    title: 'Total spend',
    data: monthly,
    series,
    xKey: 'month',
    xLabel: 'Month',
    stacked: true,
  },
};

/** Ordered categories take the sequential ramp: intensity means "more", the way the ramp is read. */
export const Sequential: Story = {
  args: {
    title: 'Deploys per weekday',
    description: 'Ordered bars use the sequential ramp',
    data: [
      { day: 'Mon', deploys: 12 },
      { day: 'Tue', deploys: 18 },
      { day: 'Wed', deploys: 9 },
      { day: 'Thu', deploys: 21 },
      { day: 'Fri', deploys: 16 },
    ],
    series: [{ key: 'deploys', label: 'Deploys' }],
    xKey: 'day',
    xLabel: 'Day',
    sequential: true,
  },
};

/** The escape hatch: any Recharts child renders inside the plot, styled by the theme object. */
export const WithReference: Story = {
  render: (args) => (
    <BarChart {...args}>
      <ReferenceLine
        y={1500}
        stroke='var(--rdk-chart-axis)'
        strokeDasharray='4 4'
        label={{ value: 'Target', position: 'insideTopRight', fill: 'var(--rdk-chart-label)', fontSize: 12 }}
      />
    </BarChart>
  ),
  args: {
    title: 'Revenue vs costs',
    description: 'The dashed rule is a Recharts ReferenceLine, passed as a child',
    data: monthly,
    series,
    xKey: 'month',
  },
};

/**
 * The site's card: the plot alone — no title, no description, a height that fits a card. The gallery photographs this
 * story rather than the Playground, because a Playground at card size is a page shrunk to illegibility.
 */
export const Card: Story = {
  args: {
    title: 'Monthly revenue',
    data: monthly,
    series,
    xKey: 'month',
    height: 150,
  },
};
