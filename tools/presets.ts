/**
 * Regenerates the preset library: 14 families × light/dark = 28 audited variants.
 *
 * Each preset is written as a DTCG override file next to the base tokens, and the manifest is rebuilt
 * from the same list so a theme file can never exist without an entry. Run with:
 *   node tools/presets.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { generateTheme, hueOf, seedAtHue, type ThemeFacetsInput } from '../packages/redrick-themes/src/index.ts';

interface Family {
  id: string;
  name: string;
  palette: NonNullable<ThemeFacetsInput['palette']>;
  /** Neutral-ramp chroma multiplier; absent means the palette's own tint (every older family). */
  neutralChroma?: number;
}

/**
 * Status colours are a band, not a hex. The danger band does not wrap: 345° is magenta, and a magenta
 * "danger" next to a rose accent is a second accent, not a status. Red is red; what a family moves is
 * where its success and info sit in their own bands. A family picks its temperature inside the band, as close to its
 * own accent as the bands allow — a red family gets a red that is not its accent, a green family a green
 * that is not its link colour. Two rules keep them readable: a status stays MIN_SEPARATION from the
 * accent, and two statuses stay MIN_TONE_SEPARATION apart, so danger never drifts into warning's orange.
 */
const BANDS: Record<'info' | 'success' | 'warning' | 'danger', [number, number]> = {
  info: [235, 270],
  success: [135, 170],
  warning: [58, 88],
  // The red core of OKLCH, not 0°: hue 0 is magenta, and a magenta danger next to a rose accent reads
  // as a second accent. 12–42 is where red stays red.
  danger: [12, 42],
};

const TONE_CHROMA = { info: 0.12, success: 0.13, warning: 0.15, danger: 0.16 } as const;
/** Degrees of separation from the accent, so a status chip never reads as the accent's own chip. */
const MIN_SEPARATION = 18;
/** Degrees between two statuses: closer than this and a warning looks like a danger. */
const MIN_TONE_SEPARATION = 30;
/**
 * The lightness a status seed sits on. It only shapes the seed's chroma in gamut: the ramp is synthesised
 * on its own lightness profile, so a tone cannot separate from the accent by depth — only by hue. That is
 * why the bands and the separations are the whole mechanism, and why a status chip always carries its
 * label: colour alone is never the difference (WCAG 1.4.1).
 */
const STATUS_L = 0.56;

const circular = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

const bandHues = ([lo, hi]: [number, number]) => {
  const span = (hi - lo + 360) % 360;
  return Array.from({ length: span + 1 }, (_, d) => (lo + d) % 360);
};

/**
 * The four seeds for one accent: the combination that stays closest to the family's hue while keeping
 * the two separations. Exhaustive over four small bands, so the result is deterministic and explainable
 * ("this family's statuses are the warmest set that still keeps danger and warning apart").
 */
export function statusSeeds(accent: string): Record<keyof typeof BANDS, string> {
  const accentHue = hueOf(accent);
  const tones = ['danger', 'warning', 'success', 'info'] as const;
  const options = Object.fromEntries(tones.map((t) => [t, bandHues(BANDS[t])])) as Record<
    (typeof tones)[number],
    number[]
  >;

  // Soft constraints: a red-accented family cannot put danger 18° away inside the red band, so the
  // separation is a penalty rather than a filter — the set always exists, and it is the least bad one.
  const penalty = (a: number, b: number, min: number) => Math.max(0, min - circular(a, b)) * 400;
  const accentCost = (h: number) => circular(h, accentHue) + penalty(h, accentHue, MIN_SEPARATION);

  let best: { hues: Record<(typeof tones)[number], number>; cost: number } | undefined;
  for (const danger of options.danger) {
    for (const warning of options.warning) {
      for (const success of options.success) {
        for (const info of options.info) {
          const cost =
            accentCost(danger) +
            accentCost(warning) +
            accentCost(success) +
            accentCost(info) +
            penalty(danger, warning, MIN_TONE_SEPARATION) +
            penalty(danger, success, MIN_TONE_SEPARATION) +
            penalty(danger, info, MIN_TONE_SEPARATION) +
            penalty(warning, success, MIN_TONE_SEPARATION) +
            penalty(warning, info, MIN_TONE_SEPARATION) +
            penalty(success, info, MIN_TONE_SEPARATION);
          if (!best || cost < best.cost) best = { hues: { danger, warning, success, info }, cost };
        }
      }
    }
  }
  if (!best) throw new Error(`no status set for accent hue ${accentHue}`);

  return Object.fromEntries(
    tones.map((tone) => [tone, seedAtHue(best!.hues[tone], STATUS_L, TONE_CHROMA[tone])]),
  ) as Record<keyof typeof BANDS, string>;
}

const FAMILIES: Family[] = [
  { id: 'redrick', name: 'Redrick', palette: { neutral: '#6f6764', accent: '#cc2936' } },
  // Warm paper and terracotta: the atelier brief (Autumn / clay direction).
  {
    id: 'atelier',
    name: 'Atelier',
    palette: { neutral: '#887052', accent: '#c25e3e', success: '#7a8a3c' },
  },
  { id: 'kanagawa', name: 'Kanagawa', palette: { neutral: '#54546d', accent: '#7e9cd8' } },
  { id: 'rose-pine', name: 'Rosé Pine', palette: { neutral: '#575279', accent: '#eb6f92' } },
  { id: 'forest', name: 'Forest', palette: { neutral: '#5b6660', accent: '#2f9e44' } },
  { id: 'ember', name: 'Ember', palette: { neutral: '#6b625c', accent: '#e8590c' } },
  { id: 'ocean', name: 'Ocean', palette: { neutral: '#5c6770', accent: '#0c8599' } },
  { id: 'plum', name: 'Plum', palette: { neutral: '#6b6470', accent: '#9c36b5' } },
  { id: 'slate', name: 'Slate', palette: { neutral: '#64748b', accent: '#3b5bdb' } },
  { id: 'sand', name: 'Sand', palette: { neutral: '#78716c', accent: '#b8860b' } },
  { id: 'crimson', name: 'Crimson', palette: { neutral: '#6d646c', accent: '#c2255c' } },
  { id: 'jade', name: 'Jade', palette: { neutral: '#3f4a48', accent: '#0ca678' } },
  { id: 'violet', name: 'Violet', palette: { neutral: '#71717a', accent: '#7048e8' } },
  // The neutral reference: a true grey next to an accent, at chroma 0. Deliberately the opposite end of
  // the range from atelier and ember. The id is a material, not a product — the palette never cites a
  // company, and this one is the black-and-white end of the set.
  { id: 'graphite', name: 'Graphite', palette: { neutral: '#737373', accent: '#0070f3' }, neutralChroma: 0 },
];

/** The shipped families keep a cast, not a wash: a third of the palette's own neutral chroma. */
const DEFAULT_NEUTRAL_CHROMA = 0.35;

/** Status seeds are computed per family unless the family pinned one by hand. */
const withStatus = FAMILIES.map((family) => {
  const seeds = statusSeeds(family.palette.accent);
  return {
    ...family,
    neutralChroma: family.neutralChroma ?? DEFAULT_NEUTRAL_CHROMA,
    palette: {
      ...family.palette,
      info: family.palette.info ?? seeds.info,
      success: family.palette.success ?? seeds.success,
      warning: family.palette.warning ?? seeds.warning,
      danger: family.palette.danger ?? seeds.danger,
    },
  };
});

const SCHEMES = ['light', 'dark'] as const;
const TONES = ['neutral', 'accent', 'danger', 'success', 'warning', 'info'] as const;


type Node = { [key: string]: Node | { $type: string; $value: string; $description?: string } };

const setPath = (root: Node, path: string[], value: { $type: string; $value: string }) => {
  let node = root;
  for (const key of path.slice(0, -1)) {
    node[key] ??= {};
    node = node[key] as Node;
  }
  node[path[path.length - 1]!] = value;
};

const root = new URL('..', import.meta.url).pathname;
const presetsDir = `${root}packages/redrick-tokens/presets`;

const families: {
  id: string;
  name: string;
  defaults: Record<string, string>;
  palette: { neutral: string; accent: string; info?: string; success?: string; warning?: string; danger?: string };
  neutralChroma?: number;
}[] = [];
const variants: { id: string; family: string; scheme: string; file: string }[] = [];
const failures: string[] = [];

for (const family of withStatus) {
  const defaults: Record<string, string> = {};
  for (const scheme of SCHEMES) {
    const id = `${family.id}-${scheme}`;
    const theme = generateTheme({
      id,
      name: `${family.name} ${scheme}`,
      scheme,
      palette: family.palette,
      ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
    });

    const tree: Node = { color: {} };
    for (const tone of TONES) {
      for (let step = 1; step <= 12; step += 1) {
        const value = theme.tokens[`color.${tone}.${step}`];
        if (value) setPath(tree, ['color', tone, String(step)], { $type: 'color', $value: value });
      }
    }
    for (const [path, value] of Object.entries(theme.tokens)) {
      if (path.startsWith('color.') && path.split('.').length === 3) continue; // ramps above
      if (!path.startsWith('color.') && !path.startsWith('tone.') && !path.startsWith('chart.')) continue;
      setPath(tree, path.split('.'), { $type: 'color', $value: value });
    }

    mkdirSync(`${presetsDir}/${family.id}`, { recursive: true });
    writeFileSync(`${presetsDir}/${family.id}/${scheme}.json`, `${JSON.stringify(tree, null, 2)}\n`);
    defaults[scheme] = id;
    variants.push({ id, family: family.id, scheme, file: `${family.id}/${scheme}.json` });
    if (!theme.audit.ok) failures.push(id);
  }
  families.push({
    id: family.id,
    name: family.name,
    defaults,
    palette: {
      neutral: family.palette.neutral!,
      accent: family.palette.accent!,
      info: family.palette.info!,
      success: family.palette.success!,
      warning: family.palette.warning!,
      danger: family.palette.danger!,
    },
    ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
  });
}

writeFileSync(`${presetsDir}/manifest.json`, `${JSON.stringify({ families, variants }, null, 2)}\n`);

console.log(`[presets] wrote ${variants.length} variants across ${families.length} families`);
if (failures.length) {
  console.error(`[presets] audit failed: ${failures.join(', ')}`);
  process.exitCode = 1;
}
