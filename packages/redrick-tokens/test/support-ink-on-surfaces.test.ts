import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * `support` is the typography's secondary ink tone, so it can be printed on any surface, not only the canvas. This
 * reads the presets: the surface ladder is a token map, so the pairs can be checked without a browser and cannot
 * drift the next time an accent is retuned.
 */
const PRESETS = join(import.meta.dirname, '../presets');

// Mirrors SURFACE_LADDER in packages/redrick-themes/src/palette.ts.
const SURFACES = {
  light: { raised: '1', surface: '2', canvas: '3', sunken: '4' },
  dark: { sunken: '1', canvas: '2', surface: '3', raised: '4' },
} as const;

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

describe('the support ink tone on every surface', () => {
  const families = readdirSync(PRESETS, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  it.each(families)('%s: support clears 4.5:1 on all four surfaces in both schemes', (family) => {
    for (const scheme of ['light', 'dark'] as const) {
      const tokens = JSON.parse(readFileSync(join(PRESETS, family, `${scheme}.json`), 'utf8'));
      const ink = value(tokens, ['color', 'support', '10']);
      for (const [role, step] of Object.entries(SURFACES[scheme])) {
        const surface = value(tokens, ['color', 'neutral', step]);
        expect(contrast(ink, surface), `${scheme} ${role}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
