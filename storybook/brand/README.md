# Redrick brand assets

The lockup, the wordmark and the mark — colour and mono, for light and dark surfaces. Everything here is
handed over as it should be used; the sheet is `redrick-brand-sheet.png`.

| Folder | File | Use |
| --- | --- | --- |
| `lockup/` | `redrick-lockup.svg` | colour, on light surfaces — the default |
| | `redrick-lockup-dark.svg` | colour, on dark surfaces |
| | `redrick-lockup-mono.svg` | one ink (`#111111`), light surfaces, single-colour print |
| | `redrick-lockup-white.svg` | white, on the brand red and on photography |
| `wordmark/` | `redrick-wordmark.svg` · `-dark.svg` · `-mono.svg` · `-white.svg` | the name alone, same four declinations |
| `mark/` | `octopus.png` | the engraving, transparent — the master (2081 × 961) |
| | `octopus-ink.png` · `octopus-white.png` | one flat ink, alpha only — also a CSS `mask-image` to tint |
| | `octopus-curl.png` · `octopus-curl-ink.png` · `octopus-curl-white.png` | the tentacle curl, square: favicon, avatar, chrome, below 40px |
| | `redrick-brand-sheet.png` | this sheet, as one image for a README or a slide |

## What is what

- **The mark is the octopus.** It is an engraving, and it stays an engraving: the raster is the source, the
  `ink`/`white` files carry the same alpha so CSS can tint them.
- **The wordmark is type, outlined.** Inter SemiBold (600), tracking −0.01em, converted to paths — no font
  file is needed to open an SVG. `Red` in `#b3232d`, `rick` in `#7f1620`: the split the site and Storybook
  already use.
- **The lockup** is the mark, a gap of 0.28 × the mark's height, and the wordmark centred on its cap height.

## Colour

| Token | Value | Where |
| --- | --- | --- |
| Red | `#b3232d` | the wordmark's first half, on light |
| rick | `#7f1620` | the wordmark's deep half, on light |
| Red on dark | `#e25858` | the wordmark's first half, on dark |
| rick on dark | `#f4b8b1` | the wordmark's deep half, on dark |
| mono ink | `#111111` | the mono files |
| white | `#ffffff` | the white files |

## Rules

- **Wordmark**: never re-set it in another face, never stretch it, never recolour one half.
- **Lockup**: minimum height 24px. Clear space around it: the mark's eye diameter (≈ 0.22 × height).
- **The mark**: the full animal reads down to 40px. Below that use the **curl** (`octopus-curl*.png`) — as
  engraved, no bold cut: the spiral and its suckers still read at 24px and at 16px.
- **Surfaces**: colour on paper; `-dark` on dark surfaces; `-white` on the brand red or on photography;
  `-mono` where only one ink is available. Never recolour the octopus itself.
- **Tint via CSS** instead of editing the PNG: `mask-image: url(octopus-ink.png)` with `background: currentColor`.

## Where it is used

- **Storybook**: the manager's brand image and the home hero (`mark/octopus.png`), the home headline (`wordmark/redrick-wordmark.svg`).
- **The docs site**: the navbar (`lockup/redrick-lockup.svg`), the home headline (`wordmark/redrick-wordmark.svg`), the hero illustration (`mark/octopus.png`), the favicon (`mark/octopus-curl.png`), the social image (`redrick-brand-sheet.png`).
- **The theme studio**: the topbar wordmark (`wordmark/redrick-wordmark.svg`).
- **The devtools launcher**: the curl (`mark/octopus-curl-ink.png`, a 112px copy lives in `packages/redrick-react/src/devtools`).
- **The Brand page**: `content/docs/foundations/brand.md` — served by the site, Storybook and the docs corpus.

## Provenance

The engraving was supplied by the project owner (2026-12-14); the wordmark paths are generated from
`packages/redrick-fonts`' Inter (OFL). See `apps/docs/static/img/README.md` for the mark's provenance note.
