---
title: Typography
---

# Typography

Type is role-based: a component asks for `body-md` or `label-lg`, never for 14px. Sizes are rem, line-heights are unitless, and the whole scale multiplies by `--rdk-scale-font`.

## Families

| Token | Stack |
| --- | --- |
| `--rdk-font-family-sans` | `'Inter', ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif` |
| `--rdk-font-family-mono` | `'JetBrains Mono', ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace` |
| `--rdk-font-family-serif` | `'Source Serif 4', Georgia, 'Times New Roman', serif` |

`@patricktabar/redrick-fonts` ships five serif families, all self-hosted and OFL-licensed, so a theme
can be judged against real faces rather than fallbacks. Import the stylesheet of the one you bind:

| stylesheet | family | axes | use it when |
| --- | --- | --- | --- |
| `serif.css` | Source Serif 4 | `wght 200–900`, `opsz`, italic | default — headings that read as product, not as editorial |
| `newsreader.css` | Newsreader | `wght 200–800`, `opsz`, italic | long-form reading, documentation prose |
| `spectral.css` | Spectral | `400`, `600`, `400 italic` | technical headings above dense data |
| `literata.css` | Literata | `wght 200–900`, `opsz`, italic | the sturdiest at small sizes; survives body copy |
| `crimson-pro.css` | Crimson Pro | `wght 200–900`, italic | display only; hairlines thin out near control sizes |
Sans and mono ship the same way — one stylesheet per family, imported only when selected:

| stylesheet | family | axes |
| --- | --- | --- |
| `inter.css` | Inter (default) | `wght 100–900` |
| `geist.css` | Geist | `wght 100–900` |
| `instrument-sans.css` | Instrument Sans | `wght 400–700`, italic |
| `figtree.css` | Figtree | `wght 300–900`, italic |
| `mono.css` | JetBrains Mono (default) | `wght 100–800` |
| `geist-mono.css` | Geist Mono | `wght 100–900` |
| `ibm-plex-mono.css` | IBM Plex Mono | 400, 500, 600, 400 italic |

Individually exported lookups (`inter-latin-wght.woff2` and friends) exist for bundlers that rewrite
`url()` themselves; most projects import the CSS and let the bundler follow it.

Georgia stays in the stack as the machine fallback: it costs nothing and covers the case where no
stylesheet is imported.

Each role then reads one of those three slots:

| Token | Stack |
| --- | --- |
| `--rdk-font-family-display-lg` | `var(--rdk-font-family-serif)` |
| `--rdk-font-family-display-md` | `var(--rdk-font-family-serif)` |
| `--rdk-font-family-display-sm` | `var(--rdk-font-family-serif)` |
| `--rdk-font-family-headline-lg` | `var(--rdk-font-family-serif)` |
| `--rdk-font-family-headline-md` | `var(--rdk-font-family-serif)` |
| `--rdk-font-family-headline-sm` | `var(--rdk-font-family-serif)` |
| `--rdk-font-family-title-md` | `var(--rdk-font-family-sans)` |
| `--rdk-font-family-title-sm` | `var(--rdk-font-family-sans)` |
| `--rdk-font-family-body-lg` | `var(--rdk-font-family-sans)` |
| `--rdk-font-family-body-md` | `var(--rdk-font-family-sans)` |
| `--rdk-font-family-label-lg` | `var(--rdk-font-family-sans)` |
| `--rdk-font-family-label-md` | `var(--rdk-font-family-sans)` |
| `--rdk-font-family-label-sm` | `var(--rdk-font-family-sans)` |
| `--rdk-font-family-code` | `var(--rdk-font-family-mono)` |
| `--rdk-font-family-title-lg` | `var(--rdk-font-family-sans)` |
| `--rdk-font-family-body-sm` | `var(--rdk-font-family-body-md)` |
| `--rdk-font-family-control` | `var(--rdk-font-family-label-lg)` |
| `--rdk-font-family-label` | `var(--rdk-font-family-label-md)` |
| `--rdk-font-family-body` | `var(--rdk-font-family-body-lg)` |
| `--rdk-font-family-display` | `var(--rdk-font-family-display-sm)` |
| `--rdk-font-family-title` | `var(--rdk-font-family-title-lg)` |
| `--rdk-font-family-metric` | `var(--rdk-font-family-title-lg)` |

### A theme may bind any role to its own face

Those three slots are the **default**, not a ceiling. A theme's `typography` accepts a `roles` map — a role id
from the table above, and the stack that role should take:

```json
{
  "typography": {
    "sans": "'Inter', ui-sans-serif, system-ui, sans-serif",
    "serif": "'Source Serif 4', Georgia, serif",
    "mono": "'JetBrains Mono', ui-monospace, monospace",
    "roles": {
      "display-lg": "'Newsreader', Georgia, serif",
      "body-md": "'Literata', Georgia, serif"
    }
  }
}
```

`generateTheme` emits `--rdk-font-family-display-lg` and `--rdk-font-family-body-md` with those stacks, and
leaves every other role on its slot. That is the point: **display and body are different reading tasks** — a
masthead at 4rem is scanned for shape, a paragraph at 1rem is read line by line — so a theme can set a display
serif with a strong contrast and a body serif built to survive a long measure, and they need not be the same
face.

What stays true:

- **A role that says nothing changes nothing.** With no `roles` entry the emitted stylesheet is byte-identical
  to one generated before this field existed, so every theme written until now renders the same.
- **A typo is an error.** Keys are the role ids above (`display-lgg` is rejected), because a silently ignored
  entry would render the default face and look like the theme did not apply.
- **`overline` has no family token of its own** — it inherits `label-sm`'s family and differs by case and
  tracking, so a `roles.overline` entry is accepted but emits nothing.
- **Aliases follow.** `body-sm`, `body`, `control`, `label`, `title`, `display` and `metric` are aliases of
  another role; overriding `body-md` moves `body-sm` with it.

## Role scale

| Role | Size | Line height | Weight |
| --- | --- | --- | --- |
| `display-lg` | `var(--rdk-font-size-8xl)` | `1.123` | `var(--rdk-font-weight-semibold)` |
| `display-md` | `var(--rdk-font-size-7xl)` | `1.156` | `var(--rdk-font-weight-semibold)` |
| `display-sm` | `var(--rdk-font-size-6xl)` | `1.222` | `var(--rdk-font-weight-semibold)` |
| `headline-lg` | `var(--rdk-font-size-5xl)` | `1.25` | `var(--rdk-font-weight-semibold)` |
| `headline-md` | `var(--rdk-font-size-4xl)` | `1.286` | `var(--rdk-font-weight-semibold)` |
| `headline-sm` | `var(--rdk-font-size-3xl)` | `1.333` | `var(--rdk-font-weight-semibold)` |
| `title-md` | `var(--rdk-font-size-lg)` | `1.5` | `var(--rdk-font-weight-medium)` |
| `title-sm` | `var(--rdk-font-size-md)` | `1.429` | `var(--rdk-font-weight-medium)` |
| `body-lg` | `var(--rdk-font-size-lg)` | `1.5` | `var(--rdk-font-weight-regular)` |
| `body-md` | `var(--rdk-font-size-md)` | `1.429` | `var(--rdk-font-weight-regular)` |
| `label-lg` | `var(--rdk-font-size-md)` | `1.429` | `var(--rdk-font-weight-medium)` |
| `label-md` | `var(--rdk-font-size-xs)` | `1.333` | `var(--rdk-font-weight-medium)` |
| `label-sm` | `var(--rdk-font-size-2xs)` | `1.455` | `var(--rdk-font-weight-medium)` |
| `overline` | `var(--rdk-font-size-label-sm)` | `var(--rdk-line-height-label-sm)` | `var(--rdk-font-weight-label-sm)` |
| `code` | `var(--rdk-font-size-md)` | `1.5` | `var(--rdk-font-weight-regular)` |
| `title-lg` | `var(--rdk-font-size-headline-sm)` | `var(--rdk-line-height-headline-sm)` | `var(--rdk-font-weight-headline-sm)` |
| `body-sm` | `var(--rdk-font-size-body-md)` | `var(--rdk-line-height-body-md)` | `var(--rdk-font-weight-body-md)` |
| `label` | `var(--rdk-font-size-label-md)` | `var(--rdk-line-height-label-md)` | `var(--rdk-font-weight-label-md)` |
| `body` | `var(--rdk-font-size-body-lg)` | `var(--rdk-line-height-body-lg)` | `var(--rdk-font-weight-body-lg)` |
| `display` | `var(--rdk-font-size-display-sm)` | `var(--rdk-line-height-display-sm)` | `var(--rdk-font-weight-display-sm)` |
| `title` | `var(--rdk-font-size-title-lg)` | `var(--rdk-line-height-title-lg)` | `var(--rdk-font-weight-title-lg)` |

## The overline

`overline` is the one role that is a *label for what follows*, not a sentence: the line above a page title, a card's eyebrow,
a section name in a rail. It shares `label-sm`'s family, size and weight, and adds the two things that make caps read at
11px — `text-transform: uppercase` and `letter-spacing: var(--rdk-letter-spacing-overline)` at `0.08em`, nearly twice
`label-sm`'s `0.046em`, because caps have no lowercase to carry the eye between letters.

Why a role and not a class on `label-sm`: `text-transform` is a transformation, not a value, so no token can carry it. That
is the whole reason it exists in CSS — and putting it on the role is what stops the seven places that want an overline from
each inventing its own weight and tracking. `Page.Header` and `Card.Header` both use it; before, they disagreed (500 vs 600,
`0.04em` vs `0.08em`).

It is a label, not a headline: it never wraps to a second line by design, never carries the `h1`, and takes
`--rdk-color-fg-label` when it belongs to a palette and `--rdk-color-fg-muted` when it is describing a card.
The same ink is available to any text as `tone='support'` — the secondary level between `default` and `muted`.

## Raw steps

| Step | Size |
| --- | --- |
| `--rdk-font-size-2xs` | `calc(0.6875rem * var(--rdk-scale-font))` |
| `--rdk-font-size-xs` | `calc(0.75rem * var(--rdk-scale-font))` |
| `--rdk-font-size-sm` | `calc(0.8125rem * var(--rdk-scale-font))` |
| `--rdk-font-size-md` | `calc(0.875rem * var(--rdk-scale-font))` |
| `--rdk-font-size-lg` | `calc(1rem * var(--rdk-scale-font))` |
| `--rdk-font-size-xl` | `calc(1.25rem * var(--rdk-scale-font))` |
| `--rdk-font-size-2xl` | `calc(1.375rem * var(--rdk-scale-font))` |
| `--rdk-font-size-3xl` | `calc(1.5rem * var(--rdk-scale-font))` |
| `--rdk-font-size-4xl` | `calc(1.75rem * var(--rdk-scale-font))` |
| `--rdk-font-size-5xl` | `calc(2rem * var(--rdk-scale-font))` |
| `--rdk-font-size-6xl` | `calc(2.25rem * var(--rdk-scale-font))` |
| `--rdk-font-size-7xl` | `calc(2.8125rem * var(--rdk-scale-font))` |
| `--rdk-font-size-8xl` | `calc(3.5625rem * var(--rdk-scale-font))` |
| `--rdk-font-size-control` | `var(--rdk-font-size-label-lg)` |
| `--rdk-font-size-metric` | `var(--rdk-font-size-title-lg)` |

## Weights

| Token | Value |
| --- | --- |
| `--rdk-font-weight-regular` | 400 |
| `--rdk-font-weight-medium` | 500 |
| `--rdk-font-weight-semibold` | 600 |
| `--rdk-font-weight-bold` | 700 |
| `--rdk-font-weight-display-lg` | var(--rdk-font-weight-semibold) |
| `--rdk-font-weight-display-md` | var(--rdk-font-weight-semibold) |
| `--rdk-font-weight-display-sm` | var(--rdk-font-weight-semibold) |
| `--rdk-font-weight-headline-lg` | var(--rdk-font-weight-semibold) |
| `--rdk-font-weight-headline-md` | var(--rdk-font-weight-semibold) |
| `--rdk-font-weight-headline-sm` | var(--rdk-font-weight-semibold) |
| `--rdk-font-weight-title-md` | var(--rdk-font-weight-medium) |
| `--rdk-font-weight-title-sm` | var(--rdk-font-weight-medium) |
| `--rdk-font-weight-body-lg` | var(--rdk-font-weight-regular) |
| `--rdk-font-weight-body-md` | var(--rdk-font-weight-regular) |
| `--rdk-font-weight-label-lg` | var(--rdk-font-weight-medium) |
| `--rdk-font-weight-label-md` | var(--rdk-font-weight-medium) |
| `--rdk-font-weight-label-sm` | var(--rdk-font-weight-medium) |
| `--rdk-font-weight-code` | var(--rdk-font-weight-regular) |
| `--rdk-font-weight-title-lg` | var(--rdk-font-weight-headline-sm) |
| `--rdk-font-weight-body-sm` | var(--rdk-font-weight-body-md) |
| `--rdk-font-weight-control` | var(--rdk-font-weight-label-lg) |
| `--rdk-font-weight-label` | var(--rdk-font-weight-label-md) |
| `--rdk-font-weight-body` | var(--rdk-font-weight-body-lg) |
| `--rdk-font-weight-display` | var(--rdk-font-weight-display-sm) |
| `--rdk-font-weight-title` | var(--rdk-font-weight-title-lg) |
| `--rdk-font-weight-metric` | var(--rdk-font-weight-title-lg) |

## Icons beside text

An icon that sits next to a label carries **85% of the label's ink** (`--rdk-icon-ink`), not the same
value. The glyph is a companion: at full ink it competes with the word, at 72% it disappears on a
filled surface. Measured against the surface it sits on:

| Surface | Label ink | Icon at 85% | Icon at 72% |
| --- | --- | --- | --- |
| canvas (light) | 17.4:1 | 11.6:1 | 7.3:1 |
| accent fill | 5.0:1 | 4.1:1 | 3.4:1 |
| danger tint | 5.0:1 | 3.8:1 | 3.0:1 |

85% is the only value that holds a visible hierarchy on every surface and still clears 3:1 (the floor
for non-text graphics) with room to spare. The relationship is a percentage of the inherited colour,
which is why it survives `tone`, both schemes and any surface without another token.

Components that already apply it: `Button` and `ToggleButton` icon slots, `Tag` icon, `Menu` item
icons, `Link` and `SearchField` affixes. Anything else opts in with `--rdk-icon-ink` or the
`.rdk-icon` class.

## Rules

- Line-height is unitless so it scales with whatever font size is applied; never set a px line-height.
- A heading level is not a size: `Heading` takes `level` and `size` as separate props, so the outline stays honest.
- Without a loaded webfont the stack falls back to system UI, which changes metrics — always check the fallback in Storybook.
