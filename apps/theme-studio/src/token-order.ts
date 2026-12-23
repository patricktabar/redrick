/**
 * Ramp order for token tables.
 *
 * A lexicographic sort puts `neutral-1, neutral-10, neutral-11, neutral-12, neutral-2` — the order a string comparator
 * produces, not the order anybody reads a ramp in or typed one in. Comparing digit runs as numbers gives
 * `1, 2, … 9, 10, 11, 12`, which is what the stylesheet declares and what the swatch strip means.
 *
 * Kept out of the component so it can be tested: an ordering bug is invisible in a screenshot until the ramp is long
 * enough to wrap.
 */
export function byTokenOrder<T>(a: [string, T], b: [string, T]): number {
  return a[0].localeCompare(b[0], 'en', { numeric: true });
}

export const tokenOrder = (names: string[]): string[] => [...names].sort((a, b) => byTokenOrder([a, 0], [b, 0]));
