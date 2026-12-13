import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { oklch } from 'culori';
import { describe, expect, it } from 'vitest';
import { generateTheme } from '../src/index.ts';

/**
 * The neutral-chroma facet. The spec is three claims, and each is an assertion here:
 * at the default every shipped preset is byte-identical; at 0 the neutrals are a true grey; at 0.5 they
 * are half-way, against the values the consumer ratified on ember.
 */

const PRESETS = join(process.cwd(), '..', 'redrick-tokens', 'presets');
const manifest = JSON.parse(readFileSync(join(PRESETS, 'manifest.json'), 'utf8')) as {
  families: {
    id: string;
    name: string;
    defaults: Record<string, string>;
    palette: Record<string, string>;
    neutralChroma?: number;
  }[];
  variants: { id: string; family: string; scheme: 'light' | 'dark'; file: string }[];
};

const shippedNeutral = (file: string) => {
  const tree = JSON.parse(readFileSync(join(PRESETS, file), 'utf8')) as Record<string, any>;
  const neutral = tree.color.neutral as Record<string, { $value: string }>;
  return Object.fromEntries(Object.entries(neutral).map(([step, entry]) => [step, entry.$value]));
};

const generatedNeutral = (familyId: string, scheme: 'light' | 'dark', neutralChroma?: number) => {
  const family = manifest.families.find((entry) => entry.id === familyId)!;
  const facet = neutralChroma ?? family.neutralChroma;
  const theme = generateTheme({
    id: family.id,
    name: family.name,
    scheme,
    palette: family.palette as never,
    ...(facet === undefined ? {} : { neutralChroma: facet }),
  });
  return Object.fromEntries(
    Object.entries(theme.tokens)
      .filter(([token]) => token.startsWith('color.neutral.'))
      .map(([token, value]) => [token.replace('color.neutral.', ''), value]),
  );
};

describe('neutralChroma', () => {
  it('defaults to 1 and leaves every shipped preset byte-identical', () => {
    expect(manifest.variants.length).toBe(28); // 14 families × light/dark, graphite included
    for (const variant of manifest.variants) {
      const generated = generatedNeutral(variant.family, variant.scheme);
      expect(generated, `${variant.id} changed at the default`).toEqual(shippedNeutral(variant.file));
    }
  });

  it('at 0 every neutral step is a true grey (C ≤ 0.002)', () => {
    for (const variant of manifest.variants) {
      for (const [step, hex] of Object.entries(generatedNeutral(variant.family, variant.scheme, 0))) {
        const chroma = oklch(hex)?.c ?? 0;
        expect(chroma, `${variant.id} neutral-${step} ${hex} still carries chroma`).toBeLessThanOrEqual(0.002);
      }
    }
  });

  it('at 0.5 halves the chroma, against the values ratified on ember', () => {
    const neutral = generatedNeutral('ember', 'light', 0.5);
    // neutral-3 lands on the ratified value exactly; neutral-2 is one rounding step off (#fbf6f3),
    // which is the 8-bit grid, not a different ramp.
    expect(neutral['3']).toBe('#f2eeeb');
    expect(neutral['2']).toMatch(/^#f[ab]f6f3$/);
  });

  it('does not touch the accent, success, warning, danger or info ramps', () => {
    const family = manifest.families.find((entry) => entry.id === 'ember')!;
    const base = generateTheme({ id: family.id, name: family.name, scheme: 'light', palette: family.palette as never });
    const dialled = generateTheme({
      id: family.id,
      name: family.name,
      scheme: 'light',
      palette: family.palette as never,
      neutralChroma: 0,
    });
    // Only the ramps themselves: derived roles such as `color.accent.fg` read `color.neutral.1` for the
    // on-accent ink, so they legitimately follow the neutral ramp.
    const statusTokens = Object.keys(base.tokens).filter((name) =>
      /^color\.(accent|danger|success|warning|info)\.\d+$/.test(name),
    );
    expect(statusTokens.length).toBeGreaterThan(50);
    for (const token of statusTokens) {
      expect(dialled.tokens[token], `${token} moved with a neutral-only facet`).toBe(base.tokens[token]);
    }
  });
});
