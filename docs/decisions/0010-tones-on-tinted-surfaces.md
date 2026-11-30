# 0010 — Tinted surfaces get their own ink and a quiet border

- **Status:** accepted
- **Date:** 2026-11-29

## Context

A tone had one text role (`tone.text`, ramp step 11) and one border role (`tone.border`, step 8). Both
were tuned for the canvas, where a link needs 4.5:1 against a near-white background. Applied to a
subtle fill they produce a chip with three loud signals at once — step-11 text (6.0–6.4:1), a step-8
border (3.2:1) and a step-3 fill — and the text reads as near-black ink inside a pale box rather than
as colour that belongs to the surface. Measured on every preset: text 6.0–6.4:1, border 3.2:1.

## Decision

Add two roles per tone:

| role                | step | measured on the subtle fill | purpose                                  |
| ------------------- | ---- | --------------------------- | ---------------------------------------- |
| `tone.<x>.on-subtle` | 10   | 4.9–5.4:1                   | text and icons that belong to that fill  |
| `tone.<x>.border-quiet` | 7 | 2.0:1                       | decorative boundary for chips and banners |

`tone.text` (11) and `tone.border` (8) keep their jobs: coloured text on the canvas, and boundaries
that must meet the 3:1 non-text requirement. Tags and banners use the new pair; the tone alias layer
exposes them as `--rdk-t-on-subtle` and `--rdk-t-border-quiet`.

## Why two extra roles instead of a "container" pair

Material's `on-*-container` is the same idea, but its container roles sit at a different tone than our
step 3, so importing the name would imply a correspondence that does not exist. Two explicit steps,
one step apart from the roles they replace, are easier to reason about than a fourth naming tier.

## Rejected alternatives

- **One text role for both surfaces, darkened to 4.5:1 on subtle.** Step 10 passes on the fill but
  would sit at 4.5:1 on the canvas — weaker than the 6:1 a link needs. One role cannot serve both.
- **No border at all on chips.** Cheap, but a subtle fill on a subtle fill (a chip on a sunken table
  header) loses its edge entirely, and dark schemes have less headroom than light ones.
- **Keeping the step-8 border and only lightening the text.** The loud edge is what makes the chip read
  as a control; the fix has to touch both.

## Consequences

- Chips and banners carry colour through the fill and the ink instead of through a border, which is
  what makes a status row scannable rather than noisy.
- Anyone using `tone.border` on a subtle fill keeps a 3:1 edge if they need one — nothing is removed.
- Two more values per tone in every preset: 10 extra declarations per variant, no new ramps.
