import { AreaChart, BarChart, LineChart, ReferenceLine, ScatterChart } from '@patricktabar/redrick-react-charts';

import '@patricktabar/redrick-react-charts/styles.css';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Charts',
  parameters: { layout: 'padded' },
} satisfies Meta;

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

export const Line: StoryObj<typeof LineChart> = {
  // Args-only stories need a component annotation to render; passing the args through a render
  // function keeps the story typed and avoids annotating the whole file with one chart.
  render: (args) => <LineChart {...args} />,
  args: {
    title: 'Revenue vs costs',
    description: 'Last six months, in USD',
    data: monthly,
    series,
    xKey: 'month',
    xLabel: 'Month',
  },
};

export const Bars: StoryObj<typeof BarChart> = {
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

export const Area: StoryObj<typeof AreaChart> = {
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
    />
  ),
};

const durations = [
  { mb: 1.2, seconds: 34 },
  { mb: 1.8, seconds: 41 },
  { mb: 2.4, seconds: 47 },
  { mb: 2.9, seconds: 44 },
  { mb: 3.6, seconds: 58 },
  { mb: 4.1, seconds: 62 },
  { mb: 5.2, seconds: 71 },
  { mb: 6.0, seconds: 88 },
];

export const Scatter: StoryObj<typeof ScatterChart> = {
  render: () => (
    <ScatterChart
      title='Duration vs bundle size'
      description='Each point is a deployment'
      data={durations}
      series={[{ key: 'seconds', label: 'Seconds', format: (value: number) => `${value}s` }]}
      xKey='mb'
      yKey='seconds'
      xLabel='Bundle (MB)'
      yLabel='Seconds'
    />
  ),
};

export const Sequential: StoryObj<typeof BarChart> = {
  /*
   * Args-only stories need a render function: the meta carries no `component`, because one file documents
   * five charts, and without it Storybook throws "the component annotation is missing from the default
   * export" — on every render, which is what fills the browser's memory.
   */
  render: (args) => <BarChart {...args} />,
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
  render: () => (
    <BarChart
      title='Revenue vs costs'
      description='The dashed rule is a Recharts ReferenceLine, passed as a child'
      data={monthly}
      series={series}
      xKey='month'
    >
      <ReferenceLine
        y={1500}
        stroke='var(--rdk-chart-axis)'
        strokeDasharray='4 4'
        label={{ value: 'Target', position: 'insideTopRight', fill: 'var(--rdk-chart-label)', fontSize: 12 }}
      />
    </BarChart>
  ),
};
