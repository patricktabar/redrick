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
}

export const initialState: StudioState = {
  neutral: '#71717a',
  accent: '#4f46e5',
  danger: '#e03131',
  success: '#2f9e44',
  warning: '#f08c00',
  scheme: 'light',
  scale: 1,
  radiusScale: 1,
  fontScale: 1,
};

const families = (manifest as { families: { id: string; name: string; palette: { neutral: string; accent: string } }[] })
  .families;

/**
 * Presets come from the published manifest, so the studio cannot drift from what the packages ship.
 * The three shape/density presets are authoring shortcuts, not themes.
 */
export const PRESETS: { id: string; label: string; state: Partial<StudioState> }[] = [
  ...families.map((family) => ({
    id: family.id,
    label: family.name,
    state: { neutral: family.palette.neutral, accent: family.palette.accent },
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
});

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
