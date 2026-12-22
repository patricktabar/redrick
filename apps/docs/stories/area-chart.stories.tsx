import { AreaChart } from '@patricktabar/redrick-react-charts';

import '@patricktabar/redrick-react-charts/styles.css';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Charts/AreaChart',
  component: AreaChart,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof AreaChart>;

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

export const Area: Story = {
  args: {
    title: 'Cumulative revenue',
    description: 'Stacked area, same palette order',
    data: monthly,
    series,
    xKey: 'month',
    xLabel: 'Month',
    stacked: true,
  },
};

export const Single: Story = {
  args: {
    title: 'Spend',
    data: monthly,
    series: [{ key: 'costs', label: 'Costs', format: money }],
    xKey: 'month',
    xLabel: 'Month',
  },
};

/**
 * The site's card: the plot alone — no title, no description, a height that fits a card. The gallery photographs this
 * story rather than the Playground, because a Playground at card size is a page shrunk to illegibility.
 */
export const Card: Story = {
  args: {
    title: 'Cumulative revenue',
    data: monthly,
    series,
    xKey: 'month',
    stacked: true,
    height: 150,
  },
};
