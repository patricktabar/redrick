import { cloneElement, type ReactElement } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type * as Recharts from 'recharts';

/*
 * jsdom has no layout engine, so the real `ResponsiveContainer` measures zero and Recharts draws no
 * plot at all — which is why the animation default cannot be asserted through the normal render. This
 * mock does what the real one does (clone the single child with a measured size) so the series element
 * actually reaches the DOM.
 */
vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<typeof Recharts>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactElement }) =>
      cloneElement(children, { width: 640, height: 280 } as never),
  };
});

const { LineChart } = await import('../src/charts.tsx');

const data = [
  { month: 'Jan', revenue: 1200, costs: 800 },
  { month: 'Feb', revenue: 1800, costs: 900 },
  { month: 'Mar', revenue: 1400, costs: 1100 },
];

const series = [
  { key: 'revenue', label: 'Revenue' },
  { key: 'costs', label: 'Costs' },
];

describe('chart motion', () => {
  it('does not animate the series unless asked', () => {
    // Recharts animates by default: the line's `stroke-dasharray` starts at zero, so a screenshot two
    // seconds after mount can catch two dots at the left edge. The animation is inline JS, which
    // `prefers-reduced-motion` does not reach, and it makes every visual baseline a race.
    const { container } = render(
      <LineChart
        title='Revenue'
        data={data}
        series={series}
        xKey='month'
      />,
    );
    const paths = container.querySelectorAll('.recharts-line-curve');
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) expect(path.getAttribute('stroke-dasharray')).toBeNull();
  });

  it('animates when the caller opts in', () => {
    const { container } = render(
      <LineChart
        title='Revenue'
        data={data}
        series={series}
        xKey='month'
        animate
      />,
    );
    const path = container.querySelector('.recharts-line-curve');
    expect(path?.getAttribute('stroke-dasharray')).not.toBeNull();
  });
});
