import { z } from 'zod';

/**
 * The role ids the token build ships a family for — read from `semantic.json`'s `fontFamily` group,
 * not invented here: a key that is not one of these is a typo, and a typo must fail the parse rather
 * than be dropped, or a theme would render with the default face and nobody would know why.
 *
 * `overline` is a real role but has no family token of its own (`typography.css` binds it to
 * `--rdk-font-family-label-sm`), so it is accepted here and deliberately not emitted — see `emit.ts`.
 */
export const TYPE_ROLE_IDS = [
  'display-lg',
  'display-md',
  'display-sm',
  'headline-lg',
  'headline-md',
  'headline-sm',
  'title-lg',
  'title-md',
  'title-sm',
  'body-lg',
  'body-md',
  'body-sm',
  'label-lg',
  'label-md',
  'label-sm',
  'overline',
  'code',
] as const;

export type TypeRoleId = (typeof TYPE_ROLE_IDS)[number];

/** A CSS stack, not a single family: `'Newsreader', Georgia, serif` is the shape a theme carries. */
const stackSchema = z.string().trim().min(1);

export const facetsSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'lowercase kebab-case only'),
  name: z.string().min(1),
  scheme: z.enum(['light', 'dark']),
  palette: z.object({
    neutral: z.string().regex(/^#[0-9a-f]{6}$/i),
    accent: z.string().regex(/^#[0-9a-f]{6}$/i),
    danger: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    info: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    success: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    warning: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
  }),
  scale: z.number().min(0.75).max(1.5).default(1),
  /**
   * Multiplier on the OKLCH chroma of the **neutral** ramp only. 1 keeps the palette's own tint (every
   * artefact shipped before this field existed is byte-identical); 0 is a true grey. Accent and status
   * ramps ignore it — their identity is the colour.
   */
  neutralChroma: z.number().min(0).max(1).default(1),
  /**
   * How far the text ink leans toward the accent, as a percentage of `accent.11` mixed into
   * `fg.default`, `fg.muted` and `fg.subtle` in OKLCH. 0 is the shipped behaviour — every artefact emitted
   * before this field existed is byte-identical — and the studio's default is 25: a page that belongs to
   * its family instead of sitting in neutral ink. 40 is the slider's ceiling: past it the ink reads as a
   * colour rather than as ink, and in dark it is already strong at 25. Surfaces and borders do not move; only the ink does.
   * The mix keeps the ink's own lightness step, so it inverts on its own in dark: `accent.11` is light
   * there, and the text warms instead of darkening.
   */
  inkTint: z.number().min(0).max(40).default(0),
  /**
   * The step of the **neutral** ramp the accent is pinned to, for a grayscale family. When set, the
   * accent is not a seed at all: `accent.1…7` are the matching neutral steps (the tints a subtle chip
   * and a quiet border sit on) and `accent.8…12` are `neutral.<step>` — so a solid button, a link, a
   * focus ring and a selected tab are the same ink as the text. `palette.accent` is then only the
   * status-band anchor, not a ramp of its own.
   */
  accentAlias: z.number().int().min(8).max(12).optional(),
  /**
   * The label/support colour. Absent means "derive it from the accent" — the rule every preset follows — and a value
   * means the person chose it, which the studio offers because a family's second voice is a design decision, not a
   * consequence. It is audited like any other ink: 4.5:1 on the canvas, or the theme is not emitted.
   */
  support: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  radiusScale: z.number().min(0).max(2).default(1),
  fontScale: z.number().min(0.8).max(1.4).default(1),
  typography: z
    .object({
      sans: z.string().min(1),
      serif: z.string().min(1),
      mono: z.string().min(1),
      /**
       * Per-role family overrides. A role that names nothing keeps the three slots above as its
       * default, so every theme written before this field existed renders byte-identically.
       * `z.partialRecord` over an enum rejects an unknown key — `display-lgg` is a schema error, not a
       * silently ignored entry — while leaving every real role optional.
       */
      roles: z.partialRecord(z.enum(TYPE_ROLE_IDS), stackSchema).default({}),
    })
    .default({
      sans: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      serif: '"Source Serif 4", Georgia, "Times New Roman", serif',
      mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      roles: {},
    }),
});

export type ThemeFacets = z.infer<typeof facetsSchema>;
export type ThemeFacetsInput = z.input<typeof facetsSchema>;
