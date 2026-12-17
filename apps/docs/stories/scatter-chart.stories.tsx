import { ScatterChart } from '@patricktabar/redrick-react-charts';

import '@patricktabar/redrick-react-charts/styles.css';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Charts/ScatterChart',
  component: ScatterChart,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ScatterChart>;

export default meta;
type Story = StoryObj<typeof meta>;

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

export const Scatter: Story = {
  args: {
    title: 'Duration vs bundle size',
    description: 'Each point is a deployment',
    data: durations,
    series: [{ key: 'seconds', label: 'Seconds', format: (value: number) => `${value}s` }],
    xKey: 'mb',
    yKey: 'seconds',
    xLabel: 'Bundle (MB)',
    yLabel: 'Seconds',
  },
};
