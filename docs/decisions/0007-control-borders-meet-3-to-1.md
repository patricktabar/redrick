# ADR 0007: Control borders meet the 3:1 non-text requirement

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

WCAG 2.2 · 1.4.11 asks for 3:1 between a control's boundary and what sits behind it. The system had three
different answers in production: the field read `border-default` (neutral-6, 1.75:1), the outline button read
`tone-border` (neutral-7, 2.45:1) and the checkbox read `border-strong` (neutral-8, 3.58:1). Two of three
failed, and the inconsistency between them read as a rendering bug.

Three options were rendered with the real component CSS before deciding: keep the status quo, raise the global
border tokens, or add a fourth `border-control` token used only by interactive controls.

## Decision

Raise the global border tokens (option B, chosen from the rendered comparison):

- `color.border.default`: neutral-6 → **neutral-8** (3.58:1 light, 3.45:1 dark)
- `color.border.strong`: neutral-8 → **neutral-9**
- `tone.*.border`: step 7 → **step 8**, so a tinted control boundary is as strong as a neutral one
- `color.border.subtle` stays neutral-5: dividers are decoration, not interactivity

The theme generator now calls `ensureContrast(…, 3)` for `border.default` and `ensureContrast(…, 4.5)` for
`border.strong`, so a synthesised theme cannot emit a failing border. The audit's threshold for that pair went
from 1.5 to 3, with a regression test that rejects the old neutral-6 value.

## Consequences

- Every control boundary passes 1.4.11 in both schemes, and the three controls finally agree.
- Surfaces get heavier: cards, popovers and dialogs are outlined at 3.58:1 instead of 1.75:1. That is visible
  in dense screens and is the accepted cost of the choice.
- Dividers and backgrounds are unchanged, so the decorative tier still reads as decoration.
- Generated themes are stricter: a seed that cannot produce a 3:1 border at step 8 is nudged along the lightness
  ramp rather than failing the audit.
- The option C alternative (a separate `border-control` token) stays available if the heavier surfaces prove
  too loud in practice; it is a token addition, not a rewrite.
