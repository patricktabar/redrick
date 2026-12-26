import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { generateTheme } from '../src/emit.ts';
import {
  bandMap,
  jobOf,
  NOT_RAMP_BACKED,
  STEP,
  stepFor,
  TONES,
  unassignedRuns,
  unassignedSteps,
} from '../src/steps.ts';
import type { Scheme } from '../src/palette.ts';

interface Family {
  id: string;
  name: string;
  palette: Record<string, string>;
  neutralChroma?: number;
  accentAlias?: number;
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const manifest = JSON.parse(
  readFileSync(join(ROOT, 'redrick-tokens', 'presets', 'manifest.json'), 'utf8'),
) as { families: Family[] };

const SCHEMES: Scheme[] = ['light', 'dark'];

const themeFor = (family: Family, scheme: Scheme) =>
  generateTheme({
    id: `${family.id}-${scheme}`,
    name: `${family.name} ${scheme}`,
    scheme,
    palette: family.palette,
    ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
    ...(family.accentAlias === undefined ? {} : { accentAlias: family.accentAlias }),
  } as Parameters<typeof generateTheme>[0]);

const variants = manifest.families.flatMap((family) =>
  SCHEMES.map((scheme) => ({ family, scheme, theme: themeFor(family, scheme) })),
);

/** Why a token has no step: a ramp primitive, a synthesised set, or a declared exemption. */
function classify(token: string): 'primitive' | 'step' | 'exempt' | 'rethrow' {
  const primitive = /^color\.([a-z]+)\.(\d+)$/.exec(token);
  if (primitive && (TONES as readonly string[]).includes(primitive[1] ?? '')) return 'primitive';
  if (/^chart\.\d+$/.test(token) && 'chart.categorical' in NOT_RAMP_BACKED) return 'exempt';
  try {
    stepFor(token);
    return 'step';
  } catch {
    return token in NOT_RAMP_BACKED ? 'exempt' : 'rethrow';
  }
}

describe('the step table is the contract', () => {
  it('holds 28 variants, so the invariant below is not running on an empty set', () => {
    expect(variants.length).toBe(28);
  });

  it('backs every emitted semantic token with a step, a primitive, or a named exemption', () => {
    const orphans: string[] = [];
    for (const { family, scheme, theme } of variants) {
      for (const token of Object.keys(theme.tokens)) {
        if (classify(token) === 'rethrow') orphans.push(`${family.id}/${scheme}: ${token}`);
      }
    }
    expect(orphans).toEqual([]);
  });

  it('never names a ramp step the table does not know about', () => {
    // The other half of the invariant: a table entry that no longer resolves is as much a drift as a
    // token with no entry, and only a full generation exercises every branch.
    for (const { theme } of variants) {
      for (const nudge of theme.nudges) {
        expect(TONES).toContain(nudge.source.tone);
        expect(nudge.source.step).toBeGreaterThanOrEqual(1);
        expect(nudge.source.step).toBeLessThanOrEqual(12);
      }
    }
  });
});

describe('nudges', () => {
  it('reports every contrast-guarded token, moved or not', () => {
    const { theme } = variants[0]!;
    expect(theme.nudges.length).toBeGreaterThan(10);
    expect(theme.nudges.every((nudge) => ['as-seeded', 'nudged', 'collapsed', 'stalled'].includes(nudge.settled))).toBe(true);
  });

  it('counts nudges in whole 0.02 L steps, never a float', () => {
    const moved = variants.flatMap(({ theme }) => theme.nudges.filter((nudge) => nudge.settled === 'nudged'));
    expect(moved.length).toBeGreaterThan(0);
    for (const nudge of moved) {
      expect(Number.isInteger(nudge.steps)).toBe(true);
      expect(nudge.steps).toBeGreaterThanOrEqual(1);
      expect(nudge.after).not.toBe(nudge.before);
    }
  });

  it('reports a collapse as a state, not as a large nudge', () => {
    // Renders must not be able to print "collapsed" as "46 nudges": the step count is 0 for every state
    // that is not a plain nudge.
    for (const { theme } of variants) {
      for (const nudge of theme.nudges) {
        if (nudge.settled !== 'nudged') expect(nudge.steps).toBe(0);
      }
    }
  });

  it('never collapses or stalls in a shipped family', () => {
    // `stalled` at 7:1 needs a canvas whose relative luminance sits between black's and white's failure
    // windows, and a shipped canvas is nowhere near it. If this ever fails, a family has an illegal
    // body ink and the preset must not ship.
    const bad = variants.flatMap(({ family, scheme, theme }) =>
      theme.nudges
        .filter((nudge) => nudge.settled === 'collapsed' || nudge.settled === 'stalled')
        .map((nudge) => `${family.id}/${scheme}: ${nudge.token} ${nudge.settled}`),
    );
    expect(bad).toEqual([]);
  });

  it('sees the one bent token the nine audited pairs do not', () => {
    const bent = variants.flatMap(({ theme }) => theme.nudges.filter((n) => n.settled === 'nudged'));
    const audited = new Set(variants[0]!.theme.audit.pairs.map((pair) => pair.fg));
    const blind = bent.filter((nudge) => !audited.has(nudge.token));
    // `border.strong` is drawn as text and nudged to 4.5:1, but it is not one of the audited pairs.
    expect(blind.length).toBeGreaterThan(0);
    expect(blind.every((nudge) => nudge.token === 'color.border.strong')).toBe(true);
  });
});

describe('audit margin', () => {
  it('reports ratio - required, and the margins vary across families', () => {
    const margins = variants.flatMap(({ theme }) => theme.audit.pairs.map((pair) => pair.margin));
    for (const pair of variants[0]!.theme.audit.pairs) expect(pair.margin).toBeCloseTo(pair.ratio - pair.required, 10);
    expect(Math.max(...margins) - Math.min(...margins)).toBeGreaterThan(1);
  });

  it('has a pair standing on its floor somewhere in the set', () => {
    // forest/light's focus ring: the contract landing on its own boundary, not a bad seed.
    const tight = variants.flatMap(({ family, scheme, theme }) =>
      theme.audit.pairs.filter((pair) => pair.margin < 0.15).map((pair) => `${family.id}/${scheme}: ${pair.label}`),
    );
    expect(tight.length).toBeGreaterThan(0);
  });
});

describe('bandMap', () => {
  it('is always 12 chips, in step order', () => {
    for (const scheme of SCHEMES) {
      for (const tone of TONES) {
        const chips = bandMap(tone, scheme);
        expect(chips.map((chip) => chip.step)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
      }
    }
  });

  it('paints the surface ladder in the direction the scheme runs it', () => {
    const light = bandMap('neutral', 'light');
    const dark = bandMap('neutral', 'dark');
    expect(light[0]?.job).toBe('raised');
    expect(light[2]?.job).toBe('canvas');
    expect(dark[1]?.job).toBe('canvas');
    expect(dark[3]?.job).toBe('raised');
  });

  it('keeps a collision as a list instead of choosing a winner', () => {
    // `field` shares a step with `canvas` in both schemes; light step 5 carries `active` and
    // `border-subtle` on the neutral ramp, and a chart ramp on the accent.
    for (const scheme of SCHEMES) {
      const field = bandMap('neutral', scheme).find((chip) => chip.jobs.includes('field'))!;
      expect(field.jobs).toContain('canvas');
      expect(field.jobs.length).toBeGreaterThan(1);
    }
    expect(bandMap('neutral', 'light')[4]!.jobs).toEqual(expect.arrayContaining(['active', 'border-subtle']));
    expect(bandMap('accent', 'light')[4]!.jobs).toContain('chart');
  });

  it('leaves holes, and they differ per ramp and per scheme', () => {
    // Light has no role on neutral-6 (the tooltip only inverts at 12); dark spends 6 on the tooltip and
    // leaves 7 empty. The accent ramp is sparser still: 1, 2, 4, 6 and 12 hold nothing in either scheme.
    // A static five-band graphic has no way to say any of that.
    const holes = (tone: Parameters<typeof bandMap>[0], scheme: Scheme) =>
      bandMap(tone, scheme)
        .filter((chip) => chip.job === 'unassigned')
        .map((chip) => chip.step);

    expect(holes('neutral', 'light')).toEqual([6, 7]);
    expect(holes('neutral', 'dark')).toEqual([7]);
    expect(holes('accent', 'light')).toEqual([1, 2, 6, 12]);
    expect(holes('accent', 'dark')).toEqual([1, 2, 6, 12]);

    // `unassignedSteps` answers per ramp, because the two ramps disagree.
    expect(unassignedSteps('neutral', 'light')).toEqual([6, 7]);
    expect(unassignedSteps('accent', 'light')).toEqual([1, 2, 6, 12]);
    expect(unassignedSteps('neutral', 'dark')).toEqual([7]);
    expect(unassignedSteps('accent', 'dark')).toEqual([1, 2, 6, 12]);
    expect(bandMap('neutral', 'dark')[5]!.jobs).toContain('tooltip');
  });

  it('gives neutral-9 and accent-9 different jobs, which is why a static band would lie', () => {
    expect(bandMap('neutral', 'light')[8]!.jobs).toContain('ink-tertiary');
    expect(bandMap('accent', 'light')[8]!.jobs).toContain('solid');
  });

  it('keeps the counts row honest enough to argue with', () => {
    // Pinned because it is the thing a prototype table gets compared against: two ramps, twelve chips,
    // and a shape no five-band graphic can produce. A tone's six roles count once each, not once per
    // tone — otherwise every chip reads "6 jobs" and the badge becomes a census of the token file.
    const counts = (tone: 'neutral' | 'accent') =>
      bandMap(tone, 'light').map((chip) => chip.jobs.length).join('·');
    expect(counts('neutral')).toBe('3·1·3·4·2·0·0·2·3·1·2·2');
    expect(counts('accent')).toBe('0·0·2·1·1·0·1·2·2·1·2·0');
  });

  it('pins the painted labels, so priority is a decision and not declaration order', () => {
    const labels = (tone: 'neutral' | 'accent', scheme: Scheme) =>
      bandMap(tone, scheme).map((chip) => chip.job).join(' ');
    expect(labels('neutral', 'light')).toBe(
      'raised surface canvas sunken active unassigned unassigned border ink solid-hover ink ink-strong',
    );
    expect(labels('neutral', 'dark')).toBe(
      'sunken canvas surface raised active tooltip unassigned border ink solid-hover ink ink-strong',
    );
    expect(labels('accent', 'light')).toBe(
      'unassigned unassigned subtle subtle-hover chart unassigned chart border solid solid-hover ink unassigned',
    );
  });

  it('collapses the grayscale accent into one block from step 8', () => {
    const accent = bandMap('accent', 'light', { accentAlias: 12 });
    expect(accent.slice(0, 7).every((chip) => !chip.collapsed)).toBe(true);
    expect(accent.slice(7).every((chip) => chip.collapsed)).toBe(true);
    expect(bandMap('accent', 'light').every((chip) => !chip.collapsed)).toBe(true);
  });

  it('gives a grayscale accent the neutral ramp it actually aliases', () => {
    // `aliasAccentRamp` returns `neutral[step]` for 1–7 and `neutral[alias]` for 8–12, so the accent
    // strip in graphite *is* the neutral strip — same jobs, same holes, one block at the end.
    const graphite = { accentAlias: 12 };
    const accent = bandMap('accent', 'light', graphite);
    const neutral = bandMap('neutral', 'light', graphite);

    expect(accent.map((chip) => chip.jobs)).toEqual(neutral.map((chip) => chip.jobs));
    expect(accent.slice(7).every((chip) => chip.collapsed)).toBe(true);
    expect(accent[11]!.job).not.toBe('unassigned');
    // The alias also *fills* a hole: accent-7 is `chart.sequential-3`, which resolves to neutral-7, so
    // graphite has one hole in light and none in dark where a chromatic family has two and one.
    expect(unassignedRuns('accent', 'light', graphite)).toEqual([{ from: 6, to: 6 }]);
    expect(unassignedRuns('neutral', 'dark', graphite)).toEqual([]);
    expect(unassignedRuns('neutral', 'light')).toEqual([{ from: 6, to: 7 }]);
  });

  it('moves the focus ring onto the neutral ramp when the accent aliases it', () => {
    // In graphite the accent's 8–12 is the ink, so `color.focus.ring` (accent-8) resolves to neutral-12
    // and `--rdk-focus-ring` is the ink colour. Painting only the accent strip said the family has no
    // focus ring at all; the ring did not vanish, it moved.
    const graphite = { accentAlias: 12 };
    expect(bandMap('accent', 'light')[7]!.jobs).toContain('focus');
    expect(bandMap('neutral', 'light')[11]!.jobs).not.toContain('focus');
    expect(bandMap('neutral', 'light', graphite)[11]!.jobs).toContain('focus');
    // One step now does what five did: the solid, the hover, the border, the ink and the ring.
    expect(bandMap('neutral', 'light', graphite)[11]!.jobs).toEqual(
      expect.arrayContaining(['focus', 'border', 'solid', 'solid-hover', 'ink', 'chart']),
    );
  });

  it('reports holes as runs, because adjacent holes are one gap', () => {
    expect(unassignedRuns('neutral', 'light')).toEqual([{ from: 6, to: 7 }]);
    expect(unassignedRuns('neutral', 'dark')).toEqual([{ from: 7, to: 7 }]);
    // A leading edge, an interior break and a trailing edge — three gaps of three different kinds.
    expect(unassignedRuns('accent', 'light')).toEqual([
      { from: 1, to: 2 },
      { from: 6, to: 6 },
      { from: 12, to: 12 },
    ]);
  });

  it('paints the tooltip step only where a scheme uses it', () => {
    expect(bandMap('neutral', 'dark')[5]!.jobs).toContain('tooltip');
    expect(bandMap('neutral', 'light')[11]!.jobs).toContain('tooltip');
  });
});

describe('the table itself', () => {
  it('has a job for every painted entry and none for the mix', () => {
    for (const token of Object.keys(STEP)) {
      if (token === 'color.overlay') expect(jobOf(token)).toBeNull();
    }
    expect(jobOf('color.fg.default')).toBe('ink-strong');
    expect(jobOf('tone.danger.solid')).toBe('solid');
  });

  it('resolves a templated token to its own ramp', () => {
    const { entry, tone } = stepFor('tone.danger.on-solid');
    expect(tone).toBe('danger');
    expect(entry.ramp).toBe('neutral');
  });

  it('cannot mistake color.fg.accent for a templated tone', () => {
    const { entry, tone } = stepFor('color.fg.accent');
    expect(tone).toBeNull();
    expect(entry.ramp).toBe('accent');
  });

  it('covers every tone through the template rather than 42 hand-written rows', () => {
    for (const tone of TONES) {
      for (const role of ['subtle', 'subtle-hover', 'border-quiet', 'border', 'solid', 'solid-hover', 'on-subtle', 'text', 'on-solid']) {
        const { entry, tone: resolved } = stepFor(`tone.${tone}.${role}`);
        expect(resolved ?? tone).toBe(tone);
        expect(entry.step.kind).toBe('step');
      }
    }
  });
});
