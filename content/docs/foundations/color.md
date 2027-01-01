---
title: Color
---

# Color

Every colour in Redrick is a 12-step ramp in OKLCH, exposed through semantic aliases. Component CSS reads the semantic tier; the ramps are for building themes, not for reaching past the contract.

## How the three tiers work

| Tier | Example | Who uses it |
| --- | --- | --- |
| Primitive ramp | `--rdk-color-neutral-5` | theme authors, the token build |
| Semantic alias | `--rdk-color-bg-raised` | component CSS |
| Component variable | `--rdk-button-bg` | consumers overriding one component |

## Semantic colours

Each alias points at a ramp step — the light theme's values below, since dark re-points the ramps and every alias
follows through `var()`. A component never names a step itself: it asks for a role, and a family that changes its accent
moves all of them at once.

| Token | Points at | Sample |
| --- | --- | --- |
| `--rdk-color-bg-raised` | `var(--rdk-color-neutral-1)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-bg-raised)'}} /> |
| `--rdk-color-bg-surface` | `var(--rdk-color-neutral-2)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-bg-surface)'}} /> |
| `--rdk-color-bg-canvas` | `var(--rdk-color-neutral-3)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-bg-canvas)'}} /> |
| `--rdk-color-bg-field` | `var(--rdk-color-neutral-3)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-bg-field)'}} /> |
| `--rdk-color-bg-sunken` | `var(--rdk-color-neutral-4)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-bg-sunken)'}} /> |
| `--rdk-color-bg-hover` | `var(--rdk-color-neutral-4)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-bg-hover)'}} /> |
| `--rdk-color-bg-active` | `var(--rdk-color-neutral-5)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-bg-active)'}} /> |
| `--rdk-color-fg-default` | `var(--rdk-color-neutral-12)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-fg-default)'}} /> |
| `--rdk-color-fg-muted` | `var(--rdk-color-neutral-11)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-fg-muted)'}} /> |
| `--rdk-color-fg-subtle` | `var(--rdk-color-neutral-10)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-fg-subtle)'}} /> |
| `--rdk-color-fg-on-accent` | `var(--rdk-color-neutral-1)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-fg-on-accent)'}} /> |
| `--rdk-color-fg-accent` | `var(--rdk-color-accent-11)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-fg-accent)'}} /> |
| `--rdk-color-fg-danger` | `var(--rdk-color-danger-11)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-fg-danger)'}} /> |
| `--rdk-color-fg-success` | `var(--rdk-color-success-11)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-fg-success)'}} /> |
| `--rdk-color-fg-info` | `var(--rdk-color-info-11)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-fg-info)'}} /> |
| `--rdk-color-fg-warning` | `var(--rdk-color-warning-11)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-fg-warning)'}} /> |
| `--rdk-color-border-subtle` | `var(--rdk-color-neutral-5)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-border-subtle)'}} /> |
| `--rdk-color-border-default` | `var(--rdk-color-neutral-8)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-border-default)'}} /> |
| `--rdk-color-border-strong` | `var(--rdk-color-neutral-9)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-border-strong)'}} /> |
| `--rdk-color-focus-ring` | `var(--rdk-color-accent-9)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-focus-ring)'}} /> |
| `--rdk-color-overlay` | `color-mix(in oklab, var(--rdk-color-neutral-12) 40%, transparent)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-color-overlay)'}} /> |

## Tones

Each tone exposes nine roles, so an emphasis can be tinted without losing contrast: `subtle` and
`subtle-hover` fills, `on-subtle` ink for those fills (step 10, at least 4.5:1), `border` for
boundaries that must meet 3:1 and `border-quiet` for decorative chip edges, plus `solid`,
`solid-hover`, `text` and `on-solid` (ADR 0010).

| Tone | Roles |
| --- | --- |
| `neutral` | 9 variables |
| `accent` | 9 variables |
| `danger` | 9 variables |
| `success` | 9 variables |
| `warning` | 9 variables |
| `info` | 9 variables |

`info` is the sixth tone and the only one that ignores the family: the seed is a fixed blue (`#1c7ed6`),
because a warm blue stops reading as "notice". It is for the families that *tell* you something —
Banner, Toast, InfoState, Status, Badge, Tag, Timeline — not for Button, where an informational tone
would compete with the accent for "primary".

## Chart palette

Categorical series read chart.1–8 in order; a sequence (heatmap, ordered buckets) uses the accent ramp.

The values below are the default theme's. A family derives its own categorical set — those are literals, not aliases
of `categorical-*`, so a theme that moves its accent moves the series with it.

| Token | Value | Sample |
| --- | --- | --- |
| `--rdk-chart-categorical-1` | `#4f46e5` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-categorical-1)'}} /> |
| `--rdk-chart-categorical-2` | `#0284c7` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-categorical-2)'}} /> |
| `--rdk-chart-categorical-3` | `#059669` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-categorical-3)'}} /> |
| `--rdk-chart-categorical-4` | `#d97706` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-categorical-4)'}} /> |
| `--rdk-chart-categorical-5` | `#e11d48` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-categorical-5)'}} /> |
| `--rdk-chart-categorical-6` | `#7c3aed` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-categorical-6)'}} /> |
| `--rdk-chart-categorical-7` | `#0891b2` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-categorical-7)'}} /> |
| `--rdk-chart-categorical-8` | `#65a30d` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-categorical-8)'}} /> |
| `--rdk-chart-1` | `#be4143` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-1)'}} /> |
| `--rdk-chart-2` | `#a45f00` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-2)'}} /> |
| `--rdk-chart-3` | `#7f7400` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-3)'}} /> |
| `--rdk-chart-4` | `#00866c` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-4)'}} /> |
| `--rdk-chart-5` | `#007f99` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-5)'}} /> |
| `--rdk-chart-6` | `#4a69cf` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-6)'}} /> |
| `--rdk-chart-7` | `#9250b3` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-7)'}} /> |
| `--rdk-chart-8` | `#b5417a` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-8)'}} /> |
| `--rdk-chart-sequential-1` | `var(--rdk-color-accent-3)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-sequential-1)'}} /> |
| `--rdk-chart-sequential-2` | `var(--rdk-color-accent-5)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-sequential-2)'}} /> |
| `--rdk-chart-sequential-3` | `var(--rdk-color-accent-7)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-sequential-3)'}} /> |
| `--rdk-chart-sequential-4` | `var(--rdk-color-accent-9)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-sequential-4)'}} /> |
| `--rdk-chart-sequential-5` | `var(--rdk-color-accent-11)` | <span style={{display:'inline-block',inlineSize:20,blockSize:20,borderRadius:4,verticalAlign:'middle',border:'1px solid var(--rdk-color-border-default)',background:'var(--rdk-chart-sequential-5)'}} /> |

| Token | Points at |
| --- | --- |
| `--rdk-chart-grid` | `var(--rdk-color-neutral-4)` |
| `--rdk-chart-axis` | `var(--rdk-color-neutral-8)` |
| `--rdk-chart-label` | `var(--rdk-color-neutral-11)` |

## Gradients

A gradient is two steps of one ramp, never two different hues: it stays inside the theme, and a
brand change moves it without touching a component.

| Token pair | From → to | Use |
| --- | --- | --- |
| `--rdk-gradient-accent-from/to` | accent 10 → 11 | a primary surface, a promotional button |
| `--rdk-gradient-{danger,success,warning}-from/to` | tone 10 → 11 | the same, per tone |
| `--rdk-gradient-text-accent-from/to` | accent 11 → 9 | headline type, which starts darker to keep its contrast |

```tsx
<button data-rdk-gradient='accent'>Upgrade</button>
<h1 data-rdk-gradient-text>Ship without the ceremony</h1>
```

Rules:

- One gradient per screen. Twice is a pattern, three times is decoration.
- The surface pair starts at **step 10**, not 9: on success and warning, white ink on step 9 measures
  4.43:1 — under the floor. From 10 it is 5.62:1 and up, on every tone.
- Text gradients need the `-text` pair, not the surface pair: a surface stop at step 10 does not clear
  4.5:1 as ink for large type on a light canvas.
- Never gradient a body paragraph. Large type only, where the glyph edges are thick enough to carry
  the transition.

## Rules

- A component never names a ramp step. If a component needs a new colour, add a semantic alias first.
- Text on a `*-solid` fill uses the matching `*-on-solid` token; the pairs are contrast-checked by the theme generator.
- Dark mode re-points the ramps inside `[data-rdk-theme='redrick-dark']` and every semantic alias follows through `var()`.

## Support: the second voice

`--rdk-color-fg-label` is the support colour — the second voice. It is not the accent (which is structural: buttons,
links, the selected row) and it is not a semantic tone (which states a condition). It is a quieter relative of the
family's own accent, so a label belongs to the palette it is printed in.

It is also the typography's `support` tone: the ink level between `default` and `muted`, for titles and labels that are
more important than muted text but do not warrant the accent or a semantic state. `Text` and `Heading` take it as
`tone='support'`; components that fill a surface (Button, Badge, Status, Tag) do not — `support` has no solid/on-solid
pair. Every value is measured on the canvas, surface, raised and sunken backgrounds in both schemes.

Each preset resolves `--rdk-color-support-10` from its accent — the hue rotated 40° on the warm side, at the eyebrow's
lightness — and `--rdk-color-fg-label` aliases it. That is what makes ochre the right label for ember's orange and teal the right one for
jade's green. A family whose accent is a neutral (graphite) takes a step of its own ramp instead: a grey has no hue to
rotate, and inventing one would put the only colour in a greyscale theme.

A generated theme can also **choose** its label colour instead of deriving it — `support` in the facets, exposed as the
Support control under Accent in the Theme Studio. A chosen value is audited like every other ink: if it fails 4.5:1 on the
canvas, the theme is not exported. The studio shows the derived value first, so an override is a decision about a colour
somebody has seen, not a hex typed blind.

Measured per family, every value clears 4.5:1 on every surface it can be printed on — canvas, surface, raised and
sunken — in both schemes; the lowest pair is forest light on sunken at 4.67:1. Three sit close to a semantic ramp —
redrick 2°, ember 9°, slate 9° — and that is deliberate: the label is small, it is never the only signal, and the
alternative was a colour that
did not belong to the family. When a surface needs to say *something is wrong*, it uses the tone, not the label.

