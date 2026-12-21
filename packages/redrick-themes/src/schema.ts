import { z } from 'zod';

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
    .object({ sans: z.string().min(1), serif: z.string().min(1), mono: z.string().min(1) })
    .default({
      sans: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      serif: '"Source Serif 4", Georgia, "Times New Roman", serif',
      mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    }),
});

export type ThemeFacets = z.infer<typeof facetsSchema>;
export type ThemeFacetsInput = z.input<typeof facetsSchema>;
