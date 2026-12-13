import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { oklch } from 'culori';
import { describe, expect, it } from 'vitest';
import { generateTheme } from '../src/index.ts';
import { aliasAccentRamp } from '../src/palette.ts';

/**
 * A grayscale family is not "a grey ramp with a coloured accent": its accent is a pointer into the
 * neutral ramp. These tests hold the two claims that make that true — the accent resolves to the ink
 * step everywhere it is used, and nothing the generator derives from it (charts included) keeps a hue.
 */

const PRESETS = join(process.cwd(), '..', 'redrick-tokens', 'presets');
const manifest = JSON.parse(readFileSync(join(PRESETS, 'manifest.json'), 'utf8')) as {
  families: {
    id: string;
    name: string;
    palette: Record<string, string>;
    neutralChroma?: number;
    accentAlias?: number;
  }[];
};

const graphite = manifest.families.find((family) => family.id === 'graphite')!;
const theme = (scheme: 'light' | 'dark', accentAlias = graphite.accentAlias) =>
  generateTheme({
    id: 'graphite',
    name: 'Graphite',
    scheme,
    palette: graphite.palette as never,
    neutralChroma: graphite.neutralChroma,
    ...(accentAlias === undefined ? {} : { accentAlias }),
  });

const chroma = (hex: string) => oklch(hex)?.c ?? 0;

describe('graphite, the grayscale family', () => {
  it('declares a pointer, not an accent seed', () => {
    expect(graphite.accentAlias).toBe(12);
  });

  it.each(['light', 'dark'] as const)('resolves the accent to the text ink in %s', (scheme) => {
    const generated = theme(scheme);
    for (let step = 8; step <= 12; step += 1) {
      expect(generated.tokens[`color.accent.${step}`], `accent.${step}`).toBe(generated.tokens['color.neutral.12']);
    }
    // The tint half still follows the neutral ramp step for step, so a subtle chip is a surface.
    for (let step = 1; step <= 7; step += 1) {
      expect(generated.tokens[`color.accent.${step}`]).toBe(generated.tokens[`color.neutral.${step}`]);
    }
    expect(generated.tokens['color.fg.default']).toBe(generated.tokens['color.neutral.12']);
    expect(generated.tokens['color.fg.accent']).toBe(generated.tokens['color.neutral.12']);
    expect(generated.tokens['color.focus.ring']).toBe(generated.tokens['color.neutral.12']);
    expect(generated.tokens['color.accent.bg']).toBe(generated.tokens['color.neutral.12']);
  });

  it.each(['light', 'dark'] as const)('leaves no chroma in any accent or chart token in %s', (scheme) => {
    const generated = theme(scheme);
    const ramps = Object.entries(generated.tokens).filter(([name]) =>
      /^color\.(accent|neutral)\.\d+$|^chart\.\d+$/.test(name),
    );
    expect(ramps.length).toBeGreaterThan(30);
    for (const [name, hex] of ramps) {
      expect(chroma(hex), `${name} ${hex} carries hue`).toBeLessThanOrEqual(0.002);
    }
  });

  it.each(['light', 'dark'] as const)('keeps status coloured in %s', (scheme) => {
    const generated = theme(scheme);
    for (const tone of ['danger', 'success', 'warning', 'info']) {
      expect(chroma(generated.tokens[`color.${tone}.9`]!), `${tone} lost its hue`).toBeGreaterThan(0.02);
    }
  });

  it.each(['light', 'dark'] as const)('passes the AA audit in %s', (scheme) => {
    const { audit } = theme(scheme);
    expect(audit.failures).toEqual([]);
    expect(audit.ok).toBe(true);
  });

  it('does not change another family', () => {
    const ember = manifest.families.find((family) => family.id === 'ember')!;
    const generated = generateTheme({
      id: 'ember',
      name: 'Ember',
      scheme: 'light',
      palette: ember.palette as never,
    });
    expect(generated.tokens['color.accent.9']).not.toBe(generated.tokens['color.neutral.12']);
    expect(chroma(generated.tokens['color.accent.9']!), 'an accent ramp of its own').toBeGreaterThan(0.05);
  });
});

describe('aliasAccentRamp', () => {
  it('roofs the top steps on the ink step and keeps the tints', () => {
    const neutral = Array.from({ length: 12 }, (_, i) => `#${String(i + 1).padStart(2, '0')}0000`);
    expect(aliasAccentRamp(neutral, 12)[8]).toBe(neutral[11]);
    expect(aliasAccentRamp(neutral, 12)[0]).toBe(neutral[0]);
    expect(aliasAccentRamp(neutral, 10)[7]).toBe(neutral[9]);
  });

  it('refuses a step the ramp does not have', () => {
    expect(() => aliasAccentRamp(['#000000'], 12)).toThrow(/no neutral step/);
  });
});
