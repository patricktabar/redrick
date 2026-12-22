import { LineChart } from '@patricktabar/redrick-react-charts';

import '@patricktabar/redrick-react-charts/styles.css';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Charts/LineChart',
  component: LineChart,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof LineChart>;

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

export const Line: Story = {
  args: {
    title: 'Revenue vs costs',
    description: 'Last six months, in USD',
    data: monthly,
    series,
    xKey: 'month',
    xLabel: 'Month',
  },
};

export const SingleSeries: Story = {
  args: {
    title: 'Signups',
    data: monthly.map((row) => ({ month: row.month, signups: row.revenue / 100 })),
    series: [{ key: 'signups', label: 'Signups' }],
    xKey: 'month',
    xLabel: 'Month',
  },
};

export const DashboardCard: Story = {
  args: {
    title: 'Revenue',
    data: monthly,
    series: [{ key: 'revenue', label: 'Revenue', format: money }],
    xKey: 'month',
    height: 200,
    showLegend: false,
  },
};

/**
 * The site's card: the plot alone — no title, no description, a height that fits a card. The gallery photographs this
 * story rather than the Playground, because a Playground at card size is a page shrunk to illegibility.
 */
export const Card: Story = {
  args: {
    title: 'Revenue vs costs',
    data: monthly,
    series,
    xKey: 'month',
    height: 150,
  },
};
