import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * #338. The label role (`color.fg.label`, aliased to `color.support.10`) was tuned against the canvas and then worn on the
 * rail — `bg.sunken`, which is `color.neutral.4` — where four of the five light presets measured between 3.95 and 4.48. A
 * group heading is text, so 4.5 is the floor wherever it is printed, not only on the page background.
 *
 * This reads the presets rather than a rendered page: the rail surface is a token, so the pair can be checked without a
 * browser and cannot drift the next time a family's accent is retuned.
 */
const PRESETS = join(import.meta.dirname, '../presets');

const luminance = (hex: string): number => {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const linear = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
};

const contrast = (a: string, b: string): number => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
};

const value = (tokens: Record<string, unknown>, path: string[]): string => {
  let node: unknown = tokens;
  for (const key of path) node = (node as Record<string, unknown>)[key];
  return (node as { $value: string }).$value;
};

describe('the label role on the surface it is printed on', () => {
  const families = readdirSync(PRESETS, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  it.each(families)('%s light: fg.label clears 4.5:1 on the rail and on the canvas', (family) => {
    const tokens = JSON.parse(readFileSync(join(PRESETS, family, 'light.json'), 'utf8'));
    // `fg.label` is an alias in the presets (`{color.support.10}`), so the measurable value is the support seed.
    const label = value(tokens, ['color', 'support', '10']);
    const rail = value(tokens, ['color', 'neutral', '4']);
    const canvas = value(tokens, ['color', 'neutral', '1']);

    expect(contrast(label, rail)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(label, canvas)).toBeGreaterThanOrEqual(4.5);
  });
});
