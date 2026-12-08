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
