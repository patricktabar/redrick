import { clampChroma, formatHex, oklch, wcagContrast } from 'culori';

export type Scheme = 'light' | 'dark';

/** Lightness profile for the 12-step scale: 1 = app bg … 12 = high-contrast text. */
const LIGHT = [0.991, 0.972, 0.935, 0.9, 0.862, 0.812, 0.718, 0.618, 0.552, 0.498, 0.452, 0.176];
const DARK = [0.17, 0.21, 0.25, 0.29, 0.33, 0.38, 0.44, 0.52, 0.64, 0.7, 0.79, 0.93];

/**
 * Synthesises a 12-step scale from one seed colour in OKLCH.
 * Chroma peaks around the solid steps and collapses at the extremes so text stays legible.
 */
export function synthesizeScale(seed: string, scheme: Scheme): string[] {
  const base = oklch(seed);
  if (!base) throw new Error(`invalid colour seed: ${seed}`);
  const lightness = scheme === 'light' ? LIGHT : DARK;
  const hue = base.h ?? 0;
  const peak = base.c ?? 0.12;

  return lightness.map((l, index) => {
    const step = index + 1;
    const weight = Math.max(0.1, 1 - Math.abs(step - 8) / 8);
    const chroma = Math.min(peak * weight, peak);
    const hex = formatHex(clampChroma({ mode: 'oklch', l, c: Math.max(0, chroma), h: hue }, 'oklch'));
    if (!hex) throw new Error(`out of gamut at step ${step}`);
    return hex;
  });
}

/** Nudges a foreground until it clears `target` contrast against `bg`. Deterministic, ≤40 steps. */
export function ensureContrast(fg: string, bg: string, target = 4.5): string {
  let current = fg;
  if (wcagContrast(current, bg) >= target) return current;
  const darker = wcagContrast('#000000', bg) >= wcagContrast('#ffffff', bg);
  for (let i = 0; i < 40; i++) {
    const color = oklch(current);
    if (!color) break;
    const l = Math.min(1, Math.max(0, (color.l ?? 0.5) + (darker ? -0.02 : 0.02)));
    const hex = formatHex(clampChroma({ ...color, l }, 'oklch'));
    if (!hex || hex === current) break;
    current = hex;
    if (wcagContrast(current, bg) >= target) return current;
  }
  // A hue-preserving nudge can stall on saturated backgrounds: fall back to the pure extremes.
  if (wcagContrast('#000000', bg) >= target) return '#000000';
  if (wcagContrast('#ffffff', bg) >= target) return '#ffffff';
  return current;
}

export function contrastRatio(a: string, b: string): number {
  return wcagContrast(a, b);
}
