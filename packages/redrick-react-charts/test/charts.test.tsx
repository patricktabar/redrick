import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AreaChart, BarChart, LineChart, axisLayout } from '../src/charts.tsx';
import { ChartTable } from '../src/chart-table.tsx';
import { SERIES_TOKENS, sequentialColor, sequentialStep, seriesColor } from '../src/series.ts';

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
describe('rtl layout', () => {
  it('mirrors both axes as a unit', () => {
    const ltr = axisLayout(false);
    const rtl = axisLayout(true);
    expect(ltr).toEqual({ margin: { top: 8, right: 12, bottom: 8, left: 0 }, xReversed: false, yOrientation: 'left' });
    expect(rtl).toEqual({ margin: { top: 8, right: 0, bottom: 8, left: 12 }, xReversed: true, yOrientation: 'right' });
  });

  it('keeps the value axis the same width either way', () => {
    expect(axisLayout(true).margin.right + axisLayout(true).margin.left).toBe(
      axisLayout(false).margin.right + axisLayout(false).margin.left,
    );
  });
});

describe('sequential ramp', () => {
  it('maps an ordered series onto the five steps', () => {
    expect([0, 1, 2, 3, 4].map((i) => sequentialStep(i, 5))).toEqual([1, 2, 3, 4, 5]);
    expect(sequentialStep(0, 1)).toBe(3);
    expect(sequentialStep(9, 10)).toBe(5);
  });
});

describe('the activity ring centre', () => {
  const sheet = readFileSync(resolve(process.cwd(), 'src/charts.css'), 'utf8');
  const blockOf = (selector: string) => {
    const start = sheet.indexOf(selector);
    expect(start, selector).toBeGreaterThan(-1);
    return sheet.slice(start, sheet.indexOf('}', start));
  };

  it('sets the figure in the code face, the caption in the label face', () => {
    expect(blockOf('.rdk-activity-ring__value-text {')).toContain('font-family: var(--rdk-font-family-code);');
    expect(blockOf('.rdk-activity-ring__value-text {')).not.toContain('font-family-display');
    expect(blockOf('.rdk-activity-ring__label {')).toContain('font-family: var(--rdk-font-family-label-sm);');
  });
});
