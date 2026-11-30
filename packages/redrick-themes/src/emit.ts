import tokensJson from '@patricktabar/redrick-tokens/tokens.json' with { type: 'json' };
import { auditTheme, type AuditResult } from './audit.ts';
import { ensureContrast, synthesizeScale, type Scheme } from './palette.ts';
import { facetsSchema, type ThemeFacets, type ThemeFacetsInput } from './schema.ts';

const TONES = ['neutral', 'accent', 'danger', 'success', 'warning'] as const;
type Tone = (typeof TONES)[number];

/** Steps that back each tone role, per the 12-step contract. */
const ROLE_STEP = {
  subtle: 3,
  'subtle-hover': 4,
  border: 8,
  solid: 9,
  'solid-hover': 10,
  text: 11,
} as const;

const DEFAULT_SEEDS: Record<Exclude<Tone, 'neutral' | 'accent'>, string> = {
  danger: '#e5484d',
  success: '#2f9e44',
  warning: '#f08c00',
};

export interface GeneratedTheme {
  facets: ThemeFacets;
  /** flat token map: `color.neutral.1` → `#fcfcfc` */
  tokens: Record<string, string>;
  audit: AuditResult;
  css: string;
}

/** Resolves facets into concrete colours, then audits them. */
export function generateTheme(input: ThemeFacetsInput): GeneratedTheme {
  const facets = facetsSchema.parse(input);
  const scheme: Scheme = facets.scheme;

  const ramps: Record<Tone, string[]> = {
    neutral: synthesizeScale(facets.palette.neutral, scheme),
    accent: synthesizeScale(facets.palette.accent, scheme),
    danger: synthesizeScale(facets.palette.danger ?? DEFAULT_SEEDS.danger, scheme),
    success: synthesizeScale(facets.palette.success ?? DEFAULT_SEEDS.success, scheme),
    warning: synthesizeScale(facets.palette.warning ?? DEFAULT_SEEDS.warning, scheme),
  };

  const tokens: Record<string, string> = {};
  for (const tone of TONES) {
    ramps[tone].forEach((hex, i) => {
      tokens[`color.${tone}.${i + 1}`] = hex;
    });
  }

  const at = (tone: Tone, step: number): string => ramps[tone][step - 1] ?? ramps[tone][0]!;
  const canvas = at('neutral', 1);

  const semantics: Record<string, string> = {
    'color.bg.canvas': canvas,
    'color.bg.surface': at('neutral', 1),
    'color.bg.subtle': at('neutral', 2),
    'color.bg.inset': at('neutral', 3),
    'color.bg.hover': at('neutral', 4),
    'color.bg.active': at('neutral', 5),
    'color.fg.default': ensureContrast(at('neutral', 12), canvas, 7),
    'color.fg.muted': ensureContrast(at('neutral', 11), canvas, 4.5),
    'color.fg.subtle': ensureContrast(at('neutral', 10), canvas, 4.5),
    'color.fg.accent': ensureContrast(at('accent', 11), canvas, 4.5),
    'color.fg.danger': ensureContrast(at('danger', 11), canvas, 4.5),
    'color.border.subtle': at('neutral', 5),
    // WCAG 1.4.11: a control boundary needs 3:1, so the generator nudges the step until it holds.
    'color.border.default': ensureContrast(at('neutral', 8), canvas, 3),
    'color.border.strong': ensureContrast(at('neutral', 9), canvas, 4.5),
    'color.accent.bg': at('accent', 9),
    'color.accent.bg-hover': at('accent', 10),
    'color.accent.fg': ensureContrast(at('neutral', 1), at('accent', 9), 4.5),
    'color.focus.ring': ensureContrast(at('accent', 8), canvas, 3),
  };

  for (const tone of TONES) {
    for (const [role, step] of Object.entries(ROLE_STEP)) {
      semantics[`tone.${tone}.${role}`] = at(tone, step);
    }
    semantics[`tone.${tone}.on-solid`] = ensureContrast(at('neutral', 1), at(tone, 9), 4.5);
  }

  const merged = { ...tokens, ...semantics };
  const audit = auditTheme((path) => merged[path]);

  return { facets, tokens: merged, audit, css: toCss(facets, merged, tokens) };
}

interface BuiltToken {
  name: string;
  value: string | number;
}

const BUILT = tokensJson as BuiltToken[];

/**
 * Tokens derived from a scale (`calc(12px * var(--rdk-scale-space))`) are resolved where they are
 * declared — on `:root`. Overriding the scale alone in a theme block would therefore change nothing
 * for an element that inherits the already-resolved value, which is why a theme scoped to a subtree
 * (the studio canvas, a preview pane, a dark section) must restate them with the factor baked in.
 */
/**
 * Same reasoning as the scale tokens: a role such as `--rdk-font-family-headline-sm` resolves its
 * `var(--rdk-font-family-serif)` on `:root`, so a theme scoped to a subtree must restate every role
 * that names a family. Otherwise switching the serif family changes nothing.
 */
function familyDeclarations(facets: ThemeFacets): string[] {
  // tokens.json holds the role tokens with the stack already resolved to a literal, so the match is
  // against the base stacks rather than a var() reference.
  const base = Object.fromEntries(
    ['sans', 'serif', 'mono'].map((role) => [role, String(BUILT.find((token) => token.name === `--rdk-font-family-${role}`)?.value ?? '')]),
  ) as Record<'sans' | 'serif' | 'mono', string>;
  const chosen = { sans: facets.typography.sans, serif: facets.typography.serif, mono: facets.typography.mono };
  const roleOf = (value: string) => (Object.keys(base) as Array<keyof typeof base>).find((role) => base[role] === value);

  return BUILT.flatMap((token) => {
    if (typeof token.value !== 'string') return [];
    const role = roleOf(token.value);
    return role ? [`  ${token.name}: ${chosen[role]};`] : [];
  });
}

function scaleDeclarations(facets: ThemeFacets): string[] {
  const factors: Record<string, number> = {
    'var(--rdk-scale-space)': facets.scale,
    'var(--rdk-scale-radius)': facets.radiusScale,
    'var(--rdk-scale-font)': facets.fontScale,
  };
  const keys = Object.keys(factors);
  return BUILT.filter((token) => {
    const value = token.value;
    return typeof value === 'string' && keys.some((key) => value.includes(key));
  })
    .map((token) => {
      let value = String(token.value);
      for (const [key, factor] of Object.entries(factors)) value = value.split(key).join(String(factor));
      return `  ${token.name}: ${value};`;
    });
}

function cssDecls(map: Record<string, string>): string {
  return Object.entries(map)
    .map(([path, value]) => `  --rdk-${path.replace(/\./g, '-')}: ${value};`)
    .join('\n');
}

function toCss(facets: ThemeFacets, all: Record<string, string>, primitives: Record<string, string>): string {
  const semantic = Object.fromEntries(Object.entries(all).filter(([path]) => !(path in primitives)));
  const referenced = Object.fromEntries(Object.entries(semantic).map(([path, value]) => [path, value]));
  return [
    `/* Redrick theme: ${facets.name} (${facets.id}, ${facets.scheme}) */`,
    `@layer rdk.theme.variant {`,
    `[data-rdk-theme="${facets.id}"] {`,
    cssDecls(primitives),
    cssDecls(referenced),
    ...scaleDeclarations(facets),
    ...familyDeclarations(facets),
    `  --rdk-scale-space: ${facets.scale};`,
    `  --rdk-scale-radius: ${facets.radiusScale};`,
    `  --rdk-scale-font: ${facets.fontScale};`,
    `  --rdk-font-family-sans: ${facets.typography.sans};`,
    `  --rdk-font-family-serif: ${facets.typography.serif};`,
    `  --rdk-font-family-mono: ${facets.typography.mono};`,
    `  color-scheme: ${facets.scheme};`,
    `}`,
    `}`,
    ``,
  ].join('\n');
}

/** Validates without emitting CSS errors; used by the studio's export gate. */
export function validateTheme(input: ThemeFacetsInput): { parsed: ThemeFacets; audit: AuditResult } {
  const theme = generateTheme(input);
  return { parsed: theme.facets, audit: theme.audit };
}
