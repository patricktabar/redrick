/** Control sizes shared by every form family, so a field, a select and a button can be mixed in a row. */
export const CONTROL_SIZES = ['sm', 'md', 'lg'] as const;
export type ControlSize = (typeof CONTROL_SIZES)[number];

/**
 * The one ladder, in tokens: `2xs` 24 · `xs` 26 · `sm` 28 · `md` 32 · `lg` 40 · `xl` 48 · `2xl` 56.
 * A family declares the subset it supports — a control takes `sm | md | lg`, an avatar takes `xs…xl` —
 * so the names mean the same thing everywhere without pretending every object has every step.
 */
export const SIZES = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
export type Size = (typeof SIZES)[number];

/**
 * Field axes shared by the single-line field families: the corner (`rounded` control or `pill`) and the
 * material (`solid` field fill or `glass` for a field floating over content).
 */
export const FIELD_SHAPES = ['rounded', 'pill'] as const;
export type FieldShape = (typeof FIELD_SHAPES)[number];

export const FIELD_SURFACES = ['solid', 'glass'] as const;
export type FieldSurface = (typeof FIELD_SURFACES)[number];
