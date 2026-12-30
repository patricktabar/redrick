---
title: Brand
---

# Brand

The lockup, the wordmark and the octopus. Every file lives in `brand/` at the repository root, with a README that
lists them; this page is what to use where.

![The Redrick brand sheet: lockup, wordmark and mark on light and dark, with the colour values](@site/static/brand/redrick-brand-sheet.png)

## The lockup

The octopus, a gap of 0.28 × its height, and the wordmark centred on its cap height. It is the default form: use it
wherever the name and the mark can live together.

| Surface | File |
| --- | --- |
| Paper, light UI | `brand/lockup/redrick-lockup.svg` |
| Dark UI | `brand/lockup/redrick-lockup-dark.svg` |
| One ink only | `brand/lockup/redrick-lockup-mono.svg` |
| On the brand red, or on photography | `brand/lockup/redrick-lockup-white.svg` |

![Redrick lockup](@site/static/brand/lockup/redrick-lockup.svg)

## The wordmark

Inter SemiBold (600) at −0.01em tracking, converted to outlines: `Red` in `#b3232d`, `rick` in `#7f1620` — on dark,
`#e25858` and `#f4b8b1`. The split is the one the site and Storybook already carry; never re-set it in another face,
never recolour one half.

![Redrick wordmark](@site/static/brand/wordmark/redrick-wordmark.svg)

## The mark

The octopus is an engraving and stays one: `brand/mark/octopus.png` is the master (2081 × 961, transparent);
`octopus-ink.png` and `octopus-white.png` are the same alpha in a single ink — ready to tint with `mask-image` and
`currentColor`.

![The octopus engraving](@site/static/brand/mark/octopus-ink.png)

Below 40px the full animal smudges, so the small sizes use the **curl** — the spiral and its suckers still read at
24px and 16px, as engraved: `brand/mark/octopus-curl.png`, `octopus-curl-ink.png`, `octopus-curl-white.png`.

![The octopus curl](@site/static/brand/mark/octopus-curl-ink.png)

## Rules

- Minimum lockup height 24px; clear space around it is the mark's eye diameter (≈ 0.22 × height).
- Colour on paper, `-dark` on dark, `-white` on the brand red or on photography, `-mono` where one ink is all there is.
- Never recolour the octopus, never stretch the lockup, never write the name in another face.
