import { AreaChart, BarChart, LineChart } from '@patricktabar/redrick-react-charts';
import '@patricktabar/redrick-react-charts/styles.css';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Charts',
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

export const Bars: Story = {
  render: () => (
    <BarChart
      title='Revenue vs costs'
      description='Grouped by month'
      data={monthly}
      series={series}
      xKey='month'
      xLabel='Month'
    />
  ),
};

export const Stacked: Story = {
  render: () => (
    <BarChart
      title='Total spend'
      data={monthly}
      series={series}
      xKey='month'
      xLabel='Month'
      stacked
    />
  ),
};

export const Area: Story = {
  render: () => (
    <AreaChart
      title='Cumulative revenue'
      description='Stacked area, same palette order'
      data={monthly}
      series={series}
      xKey='month'
      xLabel='Month'
      stacked
    />
  ),
};

export const SingleSeries: Story = {
  render: () => (
    <LineChart
      title='Signups'
      data={monthly.map((row) => ({ month: row.month, signups: row.revenue / 100 }))}
      series={[{ key: 'signups', label: 'Signups' }]}
      xKey='month'
      xLabel='Month'
      height={200}
    />
  ),
};
