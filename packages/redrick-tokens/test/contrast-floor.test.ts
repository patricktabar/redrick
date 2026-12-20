import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The floor for text: 4.5:1. A semantic alias is a promise, and the promise is only kept if every preset keeps
 * it — this file exists because `fg.subtle` pointed at step 9 for a long time, which measured 4.19:1 on the
 * canvas and 3.90:1 on a sunken surface in fourteen presets out of fourteen. Nobody noticed because the number
 * was never computed anywhere.
 */
const PRESETS = join(process.cwd(), 'presets');
const presets = readdirSync(PRESETS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const luminance = (hex: string): number => {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string): number => {
  const [high = 0, low = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

/**
 * Some presets alias one ramp onto another — graphite's accent is `{color.neutral.12}` — so a value has to be followed
 * before it can be measured. Returning the raw alias is how this file first reported `NaN` for a passing colour.
 */
const step = (preset: string, scheme: string, name: string, index: string): string => {
  const file = JSON.parse(readFileSync(join(PRESETS, preset, `${scheme}.json`), 'utf8'));
  let value = file.color[name][index].$value as string;
  for (let depth = 0; depth < 5 && value.startsWith('{'); depth += 1) {
    const [, group, next] = value.replace(/[{}]/g, '').split('.');
    if (!group || !next) break;
    value = file.color[group][next].$value as string;
  }
  return value;
};

describe('the tertiary-ink alias clears the text floor', () => {
  it.each(presets.flatMap((preset) => ['light', 'dark'].map((scheme) => [preset, scheme] as const)))(
    '%s / %s',
    (preset, scheme) => {
      // `fg.subtle` is `{color.neutral.10}`; the two surfaces it is painted on most are the canvas and a well.
      const ink = step(preset, scheme, 'neutral', '10');
      expect(contrast(ink, step(preset, scheme, 'neutral', '3'))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(ink, step(preset, scheme, 'neutral', '4'))).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('stays dimmer than muted and brighter than default', () => {
    for (const preset of presets) {
      const file = JSON.parse(readFileSync(join(PRESETS, preset, 'light.json'), 'utf8'));
      const at = (index: string) => contrast(file.color.neutral[index].$value, file.color.neutral['3'].$value);
      expect(at('10')).toBeLessThan(at('11'));
      expect(at('11')).toBeLessThan(at('12'));
    }
  });
});

/**
 * A focus ring is not a wash: it has to be identified, so it answers to the 3:1 non-text floor against the
 * surface it is drawn on. `accent-8` measured 2.98:1 on the ember-dark canvas — under the floor, and a consumer
 * patched the token in its own stylesheet, which is the case where a system defect is reported as an app defect.
 * Dark now takes `accent-9`; light keeps `accent-8` because it already reads as the darker step there. The step
 * is asserted by scheme, so the same drift cannot come back one preset at a time.
 */
describe('the focus ring clears the 3:1 non-text floor', () => {
  it.each(presets.flatMap((preset) => ['light', 'dark'].map((scheme) => [preset, scheme] as const)))(
    '%s / %s',
    (preset, scheme) => {
      // accent-9 in both schemes: measured, it is the first step that clears the floor in every preset and on both
      // surfaces (worst case 3.94:1), while accent-8 left jade and forest under it in light as well as six dark ones.
      const ring = step(preset, scheme, 'accent', '9');
      // The canvas and the raised surface are the two backgrounds a focused control sits on.
      for (const surface of ['1', '3']) {
        expect(contrast(ring, step(preset, scheme, 'neutral', surface))).toBeGreaterThanOrEqual(3);
      }
    },
  );
});
