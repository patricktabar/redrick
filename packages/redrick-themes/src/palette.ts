import { clampChroma, formatHex, oklch, wcagContrast } from 'culori';

export type Scheme = 'light' | 'dark';

/**
 * Lightness profile for the 12-step scale: 1 = the lightest surface … 12 = high-contrast text.
 * The first four steps are spaced evenly (0.023–0.027 apart) on purpose: they are the surface ladder, and a
 * UI needs at least three levels of it — page, card, card-in-card or well — before it reaches for a
 * border. Spacing them loosely was why light had one surface level and dark had two.
 */
const LIGHT = [0.999, 0.975, 0.951, 0.928, 0.862, 0.812, 0.718, 0.618, 0.552, 0.498, 0.452, 0.176];
const DARK = [0.128, 0.168, 0.212, 0.26, 0.33, 0.38, 0.44, 0.52, 0.64, 0.7, 0.79, 0.93];

/**
 * Which step backs each surface role, per scheme. Both stacks carry four distinct levels — a page, a
 * card, a card inside that card, and a well — because a UI that needs a third level should not have to
 * reach for a border to fake it. Dark spends its four steps above a sunken floor; light spends them
 * below the raised top.
 */
export const SURFACE_LADDER = {
  light: { raised: 1, surface: 2, canvas: 3, field: 3, sunken: 4 },
  dark: { sunken: 1, canvas: 2, surface: 3, raised: 4, field: 2 },
} as const;

/** Hue of a colour in OKLCH degrees, so a ramp can lean toward another. */
export function hueOf(colour: string): number {
  const parsed = oklch(colour);
  if (!parsed) throw new Error(`invalid colour: ${colour}`);
  return parsed.h ?? 0;
}

/**
 * The palette's quiet second voice: a label colour that is neither the accent (structural) nor a semantic tone (a
 * condition). It is the accent's hue rotated 40° on the warm side, at the eyebrow's lightness — which is what ochre is
 * next to ember's orange — nudged away from the semantic ramps when it lands within 8° of one. A family whose accent is a
 * neutral reports its own step 10 instead; the caller passes `null` for the hue in that case.
 */
export function supportFor(accentHex: string, scheme: Scheme, seedHues: number[], neutralStep?: string): string {
  if (neutralStep) return neutralStep;
  const base = (hueOf(accentHex) + 40) % 360;
  let hue = base;
  for (let i = 0; i < 12; i += 1) {
    const nearest = Math.min(...seedHues.map((seed) => Math.min(Math.abs(hue - seed), 360 - Math.abs(hue - seed))));
    if (nearest >= 8) break;
    hue = (hue + 4) % 360;
  }
  // 0.50, not 0.52: the label is worn on the rail — a sunken surface one step darker than the canvas — and at 0.52 four
  // of the five light presets landed between 3.95 and 4.48 there. Half a step buys 4.73–5.03 across the set, and the
  // canvas gets a little more than it had.
  return seedAtHue(hue, scheme === 'light' ? 0.5 : 0.78, scheme === 'light' ? 0.075 : 0.065);
}

/** A hex for a hue at a fixed lightness and chroma — the seed a tone ramp is synthesised from. */
export function seedAtHue(hue: number, lightness: number, chroma: number): string {
  const hex = formatHex(clampChroma({ mode: 'oklch', l: lightness, c: chroma, h: hue }, 'oklch'));
  if (!hex) throw new Error(`out of gamut at hue ${hue}, chroma ${chroma}`);
  return hex;
}

/**
 * `b` mixed into `a` in OKLCH along the shorter hue arc — the same arithmetic as CSS `color-mix(in oklch,
 * …)`, done here because the generator writes hex. A colour with no hue (a true grey) lends none: the
 * other one's hue is kept.
 */
export function mixOklch(a: string, b: string, weight: number): string {
  const ca = oklch(a);
  const cb = oklch(b);
  if (!ca || !cb) return a;
  const w = Math.min(1, Math.max(0, weight));
  if (w === 0) return a;
  const ha = ca.h ?? cb.h ?? 0;
  const hb = cb.h ?? ha;
  const delta = ((((hb - ha + 540) % 360) - 180) * w);
  const mixed = {
    mode: 'oklch' as const,
    l: ca.l + (cb.l - ca.l) * w,
    c: ca.c + (cb.c - ca.c) * w,
    h: ha + delta,
  };
  return formatHex(clampChroma(mixed, 'oklch')) ?? a;
}

export interface SurfaceTint {
  /** Hue the surfaces lean toward — normally the family's accent. */
  hue: number;
  /** How far the whole ramp leans toward that hue, 0…1. Borders and text lean too, or the page splits. */
  weight?: number;
  /** Extra chroma on the surface steps: the tint has to be visible as paper, not as candy. */
  chroma?: number;
}

/**
 * Synthesises a 12-step scale from one seed colour in OKLCH.
 * Chroma peaks around the solid steps and collapses at the extremes so text stays legible.
 *
 * With a `tint`, the surface steps lean toward the accent: a card in a red theme is a bed of pale
 * red, not a grey plate, while borders and text keep the neutral hue. The first five steps carry the
 * tint (step 1 fully, step 5 not at all), because by the hover step the surface must already read as
 * the same neutral as the rest of the page.
 */
export function synthesizeScale(seed: string, scheme: Scheme, tint?: SurfaceTint, chromaScale = 1): string[] {
  const base = oklch(seed);
  if (!base) throw new Error(`invalid colour seed: ${seed}`);
  const lightness = scheme === 'light' ? LIGHT : DARK;
  const baseHue = base.h ?? 0;
  const peak = base.c ?? 0.12;
  const tilt = tint ? (tint.weight ?? 0.35) : 0;
  const tintChroma = tint?.chroma ?? 0.012;
  // Shortest arc between the two hues, so a red accent does not travel through cyan to reach a warm grey.
  const arc = tint ? ((tint.hue - baseHue + 540) % 360) - 180 : 0;
  // The whole ramp leans: a pink surface next to a violet border reads as two different greys.
  const hue = baseHue + arc * tilt;

  return lightness.map((l, index) => {
    const step = index + 1;
    const weight = Math.max(0.1, 1 - Math.abs(step - 8) / 8);
    const surface = tint ? Math.max(0, 1 - (step - 1) / 4) : 0;
    // The neutral ramp is the only caller that passes a scale; the clamp stays last, so a dialled-down
    // ramp is still gamut-safe.
    const chroma = (Math.min(peak * weight, peak) + surface * tintChroma) * chromaScale;
    const hex = formatHex(clampChroma({ mode: 'oklch', l, c: Math.max(0, chroma), h: hue }, 'oklch'));
    if (!hex) throw new Error(`out of gamut at step ${step}`);
    return hex;
  });
}

/**
 * The accent ramp of a grayscale family: not a second ramp but a pointer into the neutral one.
 *
 * Steps 1–7 are the matching neutral steps (the tints a subtle chip, a hover fill and a quiet border
 * read from), and 8–12 are all `neutral.<inkStep>`. The roof is what makes the theme grayscale in the
 * only place it matters — `accent.9` backs the solid button, `accent.11` the link ink and `accent.8`
 * the focus ring, so every one of them is the text's own colour instead of a mid grey.
 */
export function aliasAccentRamp(neutral: string[], inkStep: number): string[] {
  const ink = neutral[inkStep - 1];
  if (!ink) throw new Error(`no neutral step ${inkStep} to alias the accent to`);
  return neutral.map((hex, index) => (index + 1 <= 7 ? hex : ink));
}

/**
 * A categorical set for a chrome that has no hue to rotate: eight greys, spaced from the ink's own
 * lightness to the lightest (darkest, in dark) step that still clears 3:1 against the canvas. Reading
 * the neutral ramp's steps instead would collapse the set — a light ramp only has five steps above the
 * 3:1 floor — and two series would arrive at almost the same grey.
 */
export function monochromeCategorical(canvas: string): string[] {
  const canvasL = oklch(canvas)?.l ?? 1;
  const lightCanvas = canvasL > 0.5;
  const inkL = lightCanvas ? 0.176 : 0.93;
  const grey = (l: number) => formatHex({ mode: 'oklch', l, c: 0, h: 0 })!;
  // Bisect the 3:1 boundary: the last series sits exactly on it, the first on the text ink.
  let passing = inkL;
  let failing = lightCanvas ? 1 : 0;
  for (let i = 0; i < 40; i += 1) {
    const mid = (passing + failing) / 2;
    if (wcagContrast(grey(mid), canvas) >= 3) passing = mid;
    else failing = mid;
  }
  return Array.from({ length: 8 }, (_, index) => grey(inkL + ((passing - inkL) * index) / 7));
}

/**
 * Eight categorical hues for charts, rotated off the theme's accent so a series set belongs to the
 * palette it is drawn in. The offsets are wide enough to stay apart at 2px, and chroma has a floor:
 * a family with a near-grey accent would otherwise draw eight grey lines.
 */
export function synthesizeCategorical(accent: string, scheme: Scheme, canvas: string): string[] {
  const base = oklch(accent);
  if (!base) throw new Error(`invalid accent seed: ${accent}`);
  const hue = base.h ?? 0;
  // Step 9 of each profile: the same lightness the solid tone sits on.
  const lightness = scheme === 'light' ? 0.552 : 0.64;
  const chroma = Math.max(0.1, Math.min(base.c ?? 0.12, 0.16));
  const offsets = [0, 40, 80, 150, 195, 245, 290, 330];

  return offsets.map((offset) => {
    const seed = formatHex(clampChroma({ mode: 'oklch', l: lightness, c: chroma, h: (hue + offset) % 360 }, 'oklch'));
    if (!seed) throw new Error(`out of gamut at hue ${hue + offset}`);
    // A series line is a graphical object: 3:1 against the surface it is drawn on.
    return ensureContrast(seed, canvas, 3);
  });
}

/** How a foreground reached its target. `stalled` is the generator giving up: no legal value exists. */
export type ContrastSettle = 'as-seeded' | 'nudged' | 'collapsed' | 'stalled';

export interface ContrastResolution {
  value: string;
  /** Signed OKLCH lightness the value moved by. 0 when the seed already cleared its target. */
  deltaL: number;
  /**
   * The delta in whole nudges — every iteration is exactly 0.02 L, so an integer is the honest unit and
   * a float reads as noise. 0 for `collapsed` and `stalled`: those are not "a big nudge", and a caller
   * that renders the number without reading `settled` must not be able to mistake one for the other.
   */
  steps: number;
  settled: ContrastSettle;
}

/**
 * Nudges a foreground until it clears `target` contrast against `bg`, and reports how it got there.
 * Deterministic, ≤40 steps.
 *
 * The four exits are not decoration. `#000`/`#fff` is a collapse — the hue is gone, the ramp step no
 * longer exists — and `stalled` means not even an extreme cleared the target, which for a 7:1 target
 * leaves the theme with no legal body ink at all.
 */
export function resolveContrast(fg: string, bg: string, target = 4.5): ContrastResolution {
  const startL = oklch(fg)?.l ?? 0;
  const settle = (value: string, settled: ContrastSettle): ContrastResolution => {
    const deltaL = (oklch(value)?.l ?? startL) - startL;
    const steps = settled === 'nudged' ? Math.round(Math.abs(deltaL) / 0.02) : 0;
    return { value, deltaL, steps, settled };
  };

  let current = fg;
  if (wcagContrast(current, bg) >= target) return settle(current, 'as-seeded');
  const darker = wcagContrast('#000000', bg) >= wcagContrast('#ffffff', bg);
  for (let i = 0; i < 40; i++) {
    const color = oklch(current);
    if (!color) break;
    const l = Math.min(1, Math.max(0, (color.l ?? 0.5) + (darker ? -0.02 : 0.02)));
    const hex = formatHex(clampChroma({ ...color, l }, 'oklch'));
    if (!hex || hex === current) break;
    current = hex;
    if (wcagContrast(current, bg) >= target) return settle(current, 'nudged');
  }
  // A hue-preserving nudge can stall on saturated backgrounds: fall back to the pure extremes.
  if (wcagContrast('#000000', bg) >= target) return settle('#000000', 'collapsed');
  if (wcagContrast('#ffffff', bg) >= target) return settle('#ffffff', 'collapsed');
  return settle(current, 'stalled');
}

export function ensureContrast(fg: string, bg: string, target = 4.5): string {
  return resolveContrast(fg, bg, target).value;
}

export function contrastRatio(a: string, b: string): number {
  return wcagContrast(a, b);
}
