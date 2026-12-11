import { generateTheme, type ThemeFacetsInput } from '@patricktabar/redrick-themes';
import manifest from '@patricktabar/redrick-tokens/presets.json';

export interface StudioState {
  neutral: string;
  accent: string;
  danger: string;
  success: string;
  warning: string;
  scheme: 'light' | 'dark';
  scale: number;
  radiusScale: number;
  fontScale: number;
  /** Neutral-ramp chroma multiplier: 1 is the palette's own tint, 0 a true grey. */
  neutralChroma: number;
  sans: string;
  serif: string;
  mono: string;
}

export const initialState: StudioState = {
  neutral: '#6f6764',
  accent: '#cc2936',
  danger: '#e03131',
  success: '#2f9e44',
  warning: '#f08c00',
  scheme: 'light',
  scale: 1,
  radiusScale: 1,
  fontScale: 1,
  neutralChroma: 1,
  sans: 'Inter',
  serif: 'Source Serif 4',
  mono: 'JetBrains Mono',
};

const families = (manifest as {
  families: { id: string; name: string; palette: { neutral: string; accent: string }; neutralChroma?: number }[];
})
  .families;

/**
 * Presets come from the published manifest, so the studio cannot drift from what the packages ship.
 * The three shape/density presets are authoring shortcuts, not themes.
 */
export const PRESETS: { id: string; label: string; state: Partial<StudioState> }[] = [
  ...families.map((family) => ({
    id: family.id,
    label: family.name,
    state: {
      neutral: family.palette.neutral,
      accent: family.palette.accent,
      ...(family.neutralChroma === undefined ? {} : { neutralChroma: family.neutralChroma }),
    },
  })),
  { id: 'sharp', label: 'Sharp corners', state: { radiusScale: 0 } },
  { id: 'round', label: 'Round', state: { radiusScale: 2 } },
  { id: 'compact', label: 'Compact', state: { scale: 0.875, fontScale: 0.95 } },
];

export const toFacets = (state: StudioState): ThemeFacetsInput => ({
  id: 'studio',
  name: 'Studio theme',
  scheme: state.scheme,
  palette: {
    neutral: state.neutral,
    accent: state.accent,
    danger: state.danger,
    success: state.success,
    warning: state.warning,
  },
  scale: state.scale,
  radiusScale: state.radiusScale,
  fontScale: state.fontScale,
  neutralChroma: state.neutralChroma,
  typography: {
    sans: `"${state.sans}", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`,
    serif: `"${state.serif}", Georgia, "Times New Roman", serif`,
    mono: `"${state.mono}", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`,
  },
});

/** Families the studio can switch between without downloading anything: shipped, then local stacks. */
export const FONT_CHOICES = {
  sans: ['Inter', 'Geist', 'Instrument Sans', 'Figtree', 'system-ui', 'Helvetica'],
  serif: ['Source Serif 4', 'Newsreader', 'Spectral', 'Literata', 'Crimson Pro', 'Georgia'],
  mono: ['JetBrains Mono', 'Geist Mono', 'IBM Plex Mono', 'ui-monospace', 'Menlo'],
} as const;

/** Runs the generator and keeps the audit alongside the CSS, so the UI can refuse to export a bad theme. */
export function buildTheme(state: StudioState) {
  const theme = generateTheme(toFacets(state));
  return {
    css: theme.css,
    audit: theme.audit,
    tokens: theme.tokens,
    ok: theme.audit.ok,
  };
}
