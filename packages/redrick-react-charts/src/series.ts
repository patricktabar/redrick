/** Categorical palette, in reading order. A ninth series restarts the cycle: never slice a category
 * into a colour a reader has already learned. */
export const SERIES_TOKENS = [
  '--rdk-chart-1',
  '--rdk-chart-2',
  '--rdk-chart-3',
  '--rdk-chart-4',
  '--rdk-chart-5',
  '--rdk-chart-6',
  '--rdk-chart-7',
  '--rdk-chart-8',
] as const;

export const CHART_CHROME = {
  grid: 'var(--rdk-chart-grid)',
  axis: 'var(--rdk-chart-axis)',
  label: 'var(--rdk-chart-label)',
} as const;

export function seriesColor(index: number): string {
  return `var(${SERIES_TOKENS[index % SERIES_TOKENS.length]})`;
}

export function sequentialColor(step: 1 | 2 | 3 | 4 | 5): string {
  return `var(--rdk-chart-sequential-${step})`;
}

export interface SeriesSpec {
  key: string;
  label: string;
  /** Optional formatter used by the table fallback and the tooltip. */
  format?: (value: number) => string;
}

/** Maps a position in an ordered series onto the five-step ramp, so a bar chart can carry intensity. */
export function sequentialStep(index: number, total: number): 1 | 2 | 3 | 4 | 5 {
  if (total <= 1) return 3;
  const step = Math.round(1 + (index / (total - 1)) * 4);
  return Math.min(5, Math.max(1, step)) as 1 | 2 | 3 | 4 | 5;
}
