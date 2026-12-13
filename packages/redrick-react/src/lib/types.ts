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
