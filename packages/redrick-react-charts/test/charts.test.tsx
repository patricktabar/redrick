import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AreaChart, BarChart, LineChart } from '../src/charts.tsx';
import { ChartTable } from '../src/chart-table.tsx';
import { SERIES_TOKENS, sequentialColor, seriesColor } from '../src/series.ts';

const data = [
  { month: 'Jan', revenue: 1200, costs: 800 },
  { month: 'Feb', revenue: 1800, costs: 900 },
  { month: 'Mar', revenue: 1400, costs: 1100 },
];

const series = [
  { key: 'revenue', label: 'Revenue', format: (v: number) => `$${v}` },
  { key: 'costs', label: 'Costs' },
];

describe('chart palette', () => {
  it('cycles the eight categorical tokens', () => {
    expect(seriesColor(0)).toBe('var(--rdk-chart-1)');
    expect(seriesColor(7)).toBe('var(--rdk-chart-8)');
    expect(seriesColor(8)).toBe('var(--rdk-chart-1)');
    expect(SERIES_TOKENS).toHaveLength(8);
  });

  it('exposes the sequential ramp', () => {
    expect(sequentialColor(3)).toBe('var(--rdk-chart-sequential-3)');
  });
});

describe('ChartTable', () => {
  it('renders one row per data point and one column per series', () => {
    render(
      <ChartTable
        caption='Revenue'
        data={data}
        series={series}
        xKey='month'
        xLabel='Month'
      />,
    );
    expect(screen.getByRole('table', { name: 'Revenue' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(4); // header + 3
    expect(screen.getByRole('rowheader', { name: 'Feb' })).toBeInTheDocument();
  });

  it('applies the series formatter', () => {
    render(
      <ChartTable
        caption='Revenue'
        data={data}
        series={series}
        xKey='month'
      />,
    );
    expect(screen.getByRole('cell', { name: '$1800' })).toBeInTheDocument();
  });
});

describe('chart wrappers', () => {
  it('renders a labelled figure with title and legend', () => {
    render(
      <LineChart
        title='Revenue vs costs'
        description='Monthly'
        data={data}
        series={series}
        xKey='month'
      />,
    );
    expect(screen.getByText('Revenue vs costs', { selector: '.rdk-chart__title' })).toBeInTheDocument();
    expect(screen.getByText('Monthly')).toHaveClass('rdk-chart__description');
    const plot = screen.getByRole('img', { name: 'Revenue vs costs' });
    expect(plot).toHaveClass('rdk-chart__plot');
    expect(screen.getAllByText('Revenue').length).toBeGreaterThan(0);
  });

  it('ships the table fallback inside a disclosure', () => {
    render(
      <BarChart
        title='Bar'
        data={data}
        series={series}
        xKey='month'
      />,
    );
    expect(screen.getByText('Show data table')).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Bar' })).toBeInTheDocument();
  });

  it('renders the area chart with the same contract', () => {
    render(
      <AreaChart
        title='Area'
        data={data}
        series={series}
        xKey='month'
        stacked
      />,
    );
    expect(screen.getByRole('img', { name: 'Area' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(4);
  });

  it('can hide the legend and the grid', () => {
    const { container } = render(
      <LineChart
        title='Bare'
        data={data}
        series={series}
        xKey='month'
        showLegend={false}
        showGrid={false}
      />,
    );
    expect(container.querySelector('.rdk-chart__legend')).toBeNull();
  });
});
