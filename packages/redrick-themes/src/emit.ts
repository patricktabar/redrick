import tokensJson from '@patricktabar/redrick-tokens/tokens.json' with { type: 'json' };
import { auditTheme, type AuditResult } from './audit.ts';
import {
  aliasAccentRamp,
  resolveContrast,
  hueOf,
  mixOklch,
  supportFor,
  monochromeCategorical,
  SURFACE_LADDER,
  synthesizeCategorical,
  synthesizeScale,
  type ContrastSettle,
  type Scheme,
} from './palette.ts';
import { facetsSchema, type ThemeFacets, type ThemeFacetsInput } from './schema.ts';
import { rampOf, resolveStep, ROLE_STEP, stepFor, SUPPORT_SEED_STEP, TONES, type RampRef, type StepRef, type Tone } from './steps.ts';

const DEFAULT_SEEDS: Record<Exclude<Tone, 'neutral' | 'accent'>, string> = {
  danger: '#e5484d',
  success: '#2f9e44',
  warning: '#f08c00',
  /* Information is the one tone that must not follow the family: a warm blue stops reading as "notice". */
  info: '#1c7ed6',
};

/**
 * One place the generator bent, recorded so the studio can show it: the step a token was read from, the
 * value that step produced, and how the ink got from one to the other.
 */
export interface Nudge {
  token: string;
  /** The ramp chip the token was read from — `{tone}` already substituted. */
  source: { tone: Tone; step: number };
  before: string;
  after: string;
  /** Signed OKLCH lightness moved. 0 when the step already cleared its target. */
  deltaL: number;
  /** Whole nudges (each is 0.02 L). 0 unless `settled === 'nudged'`. */
  steps: number;
  settled: ContrastSettle;
}

export interface GeneratedTheme {
  facets: ThemeFacets;
  /** The primitive tokens this theme resolved, kept so a pair emitter can rebuild the same declarations. */
  primitives: Record<string, string>;
  /** flat token map: `color.neutral.1` → `#fcfcfc` */
  tokens: Record<string, string>;
  audit: AuditResult;
  /**
   * Every contrast-guarded token, in emission order, whether or not it moved. `settled` is the field to
   * read: a theme can pass the audit with nothing nudged at all, and that is a different fact from
   * passing because the generator bent sixteen inks into place.
   */
  nudges: Nudge[];
  css: string;
}

/**
 * The label colour: the one somebody chose, or the accent's second voice. A chosen value still goes through the audit
 * below, so an override that fails 4.5:1 is reported like any other ink rather than silently shipped.
 */

/** Resolves facets into concrete colours, then audits them. */
export function generateTheme(input: ThemeFacetsInput): GeneratedTheme {
  const facets = facetsSchema.parse(input);
  const scheme: Scheme = facets.scheme;

  /*
   * Surfaces lean toward the accent instead of sitting on a grey: a card in a red theme is a bed of
   * pale red. Borders and text keep the neutral hue, so the tint reads as paper, not as a status.
   */
  const surfaceTint = { hue: hueOf(facets.palette.accent) };

  const neutral = synthesizeScale(facets.palette.neutral, scheme, surfaceTint, facets.neutralChroma);

  /*
   * A grayscale family does not have a second ramp: `accentAlias` says which neutral step is the ink,
   * and the accent is that ramp read under a second name. Everything downstream — the solid button,
   * the link, the focus ring, the selected tab — follows without a per-role exception.
   */
  const accentRamp =
    facets.accentAlias === undefined
      ? synthesizeScale(facets.palette.accent, scheme)
      : aliasAccentRamp(neutral, facets.accentAlias);

  const ramps: Record<Tone, string[]> = {
    neutral,
    accent: accentRamp,
    danger: synthesizeScale(facets.palette.danger ?? DEFAULT_SEEDS.danger, scheme),
    success: synthesizeScale(facets.palette.success ?? DEFAULT_SEEDS.success, scheme),
    warning: synthesizeScale(facets.palette.warning ?? DEFAULT_SEEDS.warning, scheme),
    info: synthesizeScale(facets.palette.info ?? DEFAULT_SEEDS.info, scheme),
  };

  const tokens: Record<string, string> = {};
  for (const tone of TONES) {
    ramps[tone].forEach((hex, i) => {
      tokens[`color.${tone}.${i + 1}`] = hex;
    });
  }

  const at = (tone: Tone, step: number): string => ramps[tone][step - 1] ?? ramps[tone][0]!;
  const canvas = at('neutral', SURFACE_LADDER[scheme].canvas);

  /*
   * Every ramp-backed token is read through `t`, which takes its step from `STEP` and records how the ink
   * got from the step's own colour to the one that ships. The table is the contract: after this there is
   * no step number left in this file to drift away from it.
   */
  const nudges = new Map<string, Nudge>();
  const t = (token: string): string => {
    const { entry, tone } = stepFor(token);
    const valueOf = (ref: { ramp: RampRef; step: StepRef }): string => {
      const ramp = ref.ramp === '{tone}' ? tone : ref.ramp;
      if (!ramp) throw new Error(`${token}: a templated entry needs its tone`);
      return at(ramp, resolveStep(ref.step, scheme));
    };

    const before = valueOf(entry);
    if (entry.transform === 'mix') return `color-mix(in oklab, ${before} ${entry.mix ?? 40}%, transparent)`;
    if (entry.transform === 'raw' || !entry.against) return before;

    const resolved = resolveContrast(before, valueOf(entry.against), entry.target ?? 4.5);
    nudges.set(token, {
      token,
      source: { tone: rampOf(entry, tone), step: resolveStep(entry.step, scheme) },
      before,
      after: resolved.value,
      deltaL: resolved.deltaL,
      steps: resolved.steps,
      settled: resolved.settled,
    });
    return resolved.value;
  };

  /*
   * The surface ladder is the one the token build ships: light puts the page at step 2 and cards at 1,
   * dark puts the page at 1 and lifts cards to 2. A generated theme that put both on step 1 looked
   * flat next to the presets it is supposed to match.
   */
  const semantics: Record<string, string> = {
    'color.bg.canvas': t('color.bg.canvas'),
    'color.bg.surface': t('color.bg.surface'),
    'color.bg.hover': t('color.bg.hover'),
    'color.bg.active': t('color.bg.active'),
    'color.fg.default': t('color.fg.default'),
    'color.fg.muted': t('color.fg.muted'),
    // The tertiary step is for large secondary text (24px, or 18.66px bold): at that size AA asks 3:1,
    // and a step that only clears 4.5 would sit on top of `muted` and read as the same grey.
    'color.fg.subtle': t('color.fg.subtle'),
    'color.fg.accent': t('color.fg.accent'),
    'color.fg.danger': t('color.fg.danger'),
    'color.border.subtle': t('color.border.subtle'),
    // WCAG 1.4.11: a control boundary needs 3:1, so the generator nudges the step until it holds.
    'color.border.default': t('color.border.default'),
    'color.border.strong': t('color.border.strong'),
    'color.accent.bg': t('color.accent.bg'),
    'color.accent.bg-hover': t('color.accent.bg-hover'),
    'color.accent.fg': t('color.accent.fg'),
    'color.focus.ring': t('color.focus.ring'),
  };

  /*
   * Ink tint: the text leans toward the family's accent. 0 is the shipped behaviour and stays byte-identical
   * (every preset ships 0); the studio opens at 40. The mix is with `accent.11` — the same step the
   * accent's own text uses — so in dark, where that step is light, the ink warms instead of darkening.
   * Only the three ink steps move: surfaces and borders keep the neutral ramp, or the page would lose the
   * structure that makes a border a border.
   */
  if (facets.inkTint > 0) {
    const accentInk = at('accent', 11);
    for (const [token, floor] of [
      ['color.fg.default', 7],
      ['color.fg.muted', 4.5],
      ['color.fg.subtle', 3],
    ] as const) {
      const tinted = mixOklch(semantics[token] as string, accentInk, facets.inkTint / 100);
      // A tint that lifts the ink off the page still has to clear the floor the untinted ink cleared.
      semantics[token] = resolveContrast(tinted, canvas, floor).value;
    }
  }

  /*
   * Selection is the ink, not a step. The generator is allowed to move `fg.default` for contrast (7:1 on
   * the canvas), so the mark on a chosen cursor has to follow that resolved value — aliasing neutral-12
   * would leave the ring one increment away from the text beside it, and none of today's variants would
   * show the divergence until a diff.
   */
  semantics['color.selection'] = semantics['color.fg.default'] as string;

  for (const tone of TONES) {
    for (const role of Object.keys(ROLE_STEP)) {
      semantics[`tone.${tone}.${role}`] = t(`tone.${tone}.${role}`);
    }
    semantics[`tone.${tone}.on-solid`] = t(`tone.${tone}.on-solid`);
  }

  /*
   * Surface roles and the tooltip pair are declared on :root as references to a ramp step, so they
   * resolve there and a theme scoped to a subtree inherits the already-resolved light value. Every one
   * of them has to be restated with the theme's own ramp, or a table header stays #e9e9eb in dark.
   * Same reasoning as the scale tokens below; the ladder matches the one the token build ships.
   */
  for (const role of Object.keys(SURFACE_LADDER[scheme])) {
    semantics[`color.bg.${role}`] = t(`color.bg.${role}`);
  }
  semantics['color.tooltip.bg'] = t('color.tooltip.bg');
  semantics['color.tooltip.fg'] = t('color.tooltip.fg');
  semantics['color.overlay'] = t('color.overlay');


  /*
   * Charts are the one palette a theme cannot inherit: `--rdk-chart-*` points at primitives on
   * :root, so every preset drew the default indigo series over its own colours. The categorical set
   * rotates off the accent hue so a themed chart belongs to the theme; the chrome stays neutral.
   * A grayscale family has no hue to rotate, so its series are neutral steps held to the same 3:1.
   */
  const categorical =
    facets.accentAlias === undefined
      ? synthesizeCategorical(facets.palette.accent, scheme, canvas)
      : monochromeCategorical(canvas);
  categorical.forEach((hex, index) => {
    semantics[`chart.${index + 1}`] = hex;
  });
  semantics['chart.grid'] = t('chart.grid');
  semantics['chart.axis'] = t('chart.axis');
  semantics['chart.label'] = t('chart.label');
  ([1, 2, 3, 4, 5] as const).forEach((index) => {
    semantics[`chart.sequential-${index}`] = t(`chart.sequential-${index}`);
  });

  /*
   * The label role: a palette's second voice, for an eyebrow or a section label. It rides the family's own accent rather
   * than the theme's neutral, so a generated theme matches the presets it is meant to resemble, and it is emitted as a
   * real token plus the semantic alias the components read.
   */
  const support = facets.support ?? supportFor(
    facets.palette.accent,
    scheme,
    [facets.palette.danger ?? DEFAULT_SEEDS.danger, facets.palette.success ?? DEFAULT_SEEDS.success,
     facets.palette.warning ?? DEFAULT_SEEDS.warning, facets.palette.info ?? DEFAULT_SEEDS.info].map(hueOf),
    facets.accentAlias === undefined ? undefined : at('neutral', resolveStep(SUPPORT_SEED_STEP, scheme)),
  );
  semantics['color.support.10'] = support;
  semantics['color.fg.label'] = support;

  // The same trap one level up: ink on a solid tone and the tone's own text colour.
  semantics['color.fg.on-accent'] = t('color.fg.on-accent');
  for (const tone of ['danger', 'success', 'warning', 'info'] as const) {
    semantics[`color.fg.${tone}`] = t(`color.fg.${tone}`);
  }

  const merged = { ...tokens, ...semantics };
  const audit = auditTheme((path) => merged[path]);

  return {
    facets,
    primitives: tokens,
    tokens: merged,
    audit,
    nudges: [...nudges.values()],
    css: toCss(facets, merged, tokens),
  };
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
type FamilyRole = 'sans' | 'serif' | 'mono';

const FAMILY_PREFIX = '--rdk-font-family-';

/**
 * The role a family token names, read from its **name**. The value comparison this replaces only matched
 * while a role's stack was character-for-character the default one: restate a stack with a different tail
 * — which the studio's own facets do — and the role silently stopped following the choice.
 */
function familyRoleOf(tokenName: string): FamilyRole | null {
  if (!tokenName.startsWith(FAMILY_PREFIX)) return null;
  const name = tokenName.slice(FAMILY_PREFIX.length);
  if (name === 'sans' || name === 'serif' || name === 'mono') return name;
  if (/^(display|headline)(-|$)/.test(name)) return 'serif';
  if (/^(mono|code)(-|$)/.test(name)) return 'mono';
  return 'sans';
}

/**
 * Roles the token build declares as an alias of another role rather than of a slot —
 * `fontFamily.body-sm: {fontFamily.body-md}` and friends in `tokens/semantic.json`. So a theme that
 * overrides `body-md` moves `body-sm` (and `body`, which aliases `body-lg`) with it; the emitted map is
 * resolved, so the link cannot be recovered from the token values and is stated here instead.
 */
const ROLE_ALIAS: Record<string, string> = {
  'body-sm': 'body-md',
  control: 'label-lg',
  label: 'label-md',
  body: 'body-lg',
  title: 'title-lg',
  display: 'display-sm',
  metric: 'title-lg',
};

function familyDeclarations(facets: ThemeFacets): string[] {
  const chosen: Record<FamilyRole, string> = {
    sans: facets.typography.sans,
    serif: facets.typography.serif,
    mono: facets.typography.mono,
  };
  const roles = facets.typography.roles;

  /*
   * A role that names its own stack wins over its slot. The overrides are read by role id, the same ids
   * the schema validates, so this cannot drift from the token names. A token that only aliases another
   * role follows it, recursively: `--rdk-font-family-display` is `display-sm` under a second name, and
   * `body` is `body-lg`, so overriding one of a group has to carry the aliases with it.
   */
  const stackOf = (tokenName: string, depth = 0): string | null => {
    const key = tokenName.slice(FAMILY_PREFIX.length);
    const override = roles[key as keyof typeof roles];
    if (typeof override === 'string' && override.trim().length > 0) return override;
    const target = ROLE_ALIAS[key];
    if (target && depth < 4) return stackOf(`${FAMILY_PREFIX}${target}`, depth + 1);
    const role = familyRoleOf(tokenName);
    return role ? chosen[role] : null;
  };

  return BUILT.flatMap((token) => {
    if (typeof token.value !== 'string') return [];
    // Only real family tokens are restated: `overline` is a role with no family token of its own
    // (typography.css binds it to `label-sm`), so an override on it has nothing to declare.
    if (familyRoleOf(token.name) === null) return [];
    const stack = stackOf(token.name);
    return stack ? [`  ${token.name}: ${stack};`] : [];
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
  }).map((token) => {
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

function toCss(
  facets: ThemeFacets,
  all: Record<string, string>,
  primitives: Record<string, string>,
  selector = `[data-rdk-theme="${facets.id}"]`,
): string {
  const semantic = Object.fromEntries(Object.entries(all).filter(([path]) => !(path in primitives)));
  const referenced = Object.fromEntries(Object.entries(semantic).map(([path, value]) => [path, value]));
  return [
    `/* Redrick theme: ${facets.name} (${facets.id}, ${facets.scheme}) */`,
    `@layer rdk.theme.variant {`,
    `${selector} {`,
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

/**
 * One stylesheet for a theme family: light on the theme attribute, dark on the same attribute plus the
 * scheme, `color-scheme` per block.
 *
 * The per-scheme `css` from `generateTheme` is still what a two-file consumer gets; this is the shape a
 * consumer wants when it has to switch at runtime, because the two schemes then share one file and one
 * attribute contract instead of two files with colliding selectors.
 */
export function emitThemePair(input: { id: string; name?: string; light: ThemeFacetsInput; dark: ThemeFacetsInput }): {
  css: string;
  light: GeneratedTheme;
  dark: GeneratedTheme;
} {
  const light = generateTheme({ ...input.light, id: input.id, scheme: 'light' });
  const dark = generateTheme({ ...input.dark, id: input.id, scheme: 'dark' });
  const lightBlock = toCss(light.facets, light.tokens, light.primitives, `[data-rdk-theme="${input.id}"]`);
  const darkBlock = toCss(
    dark.facets,
    dark.tokens,
    dark.primitives,
    `[data-rdk-theme="${input.id}"][data-rdk-scheme="dark"]`,
  );
  const header = `/* Redrick theme: ${input.name ?? input.id} — light and dark in one stylesheet */`;
  return { css: `${header}\n${lightBlock}${darkBlock}`, light, dark };
}

/** Validates without emitting CSS errors; used by the studio's export gate. */
export function validateTheme(input: ThemeFacetsInput): { parsed: ThemeFacets; audit: AuditResult } {
  const theme = generateTheme(input);
  return { parsed: theme.facets, audit: theme.audit };
}
