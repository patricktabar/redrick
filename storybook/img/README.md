# The octopus

Three jobs, one source: an engraved octopus on paper white (dark ink on a light field), which is what
the ASCII pipeline needs. Everything here is derived from it.

| file | what it is | use it at |
| --- | --- | --- |
| `octopus.png` | the engraving, cropped to the subject and keyed on alpha, so it keeps its line work and sits on any surface | **large only** — docs hero, watermark, empty states, covers (≥ 40px tall) |
| `octopus-ink.png` | one flat ink (`#111`), alpha only | any size, as a `mask-image` so CSS tints it with `--rdk-color-accent-9` |
| the console banner | the same alpha on the ramp ` ░▒▓█`, 100 × 23, one tone per glyph | `packages/redrick-react/src/devtools/banner.ts` |

## How the console banner is built

The arms are one or two pixels wide at console width, so the cell has to hold two pixel rows (the ramp
at 100 columns, 23 rows) and each glyph has to carry its own tone: `░` at 28%, `▒` 46%, `▓` 70%, `█`
100% of the accent. Density is the shading — a hard threshold is a blob, and a five-step ramp in one
flat colour dithers into noise. `line-height: 0.8` is what keeps rows tiling; at 1 there is a seam
between the block glyphs.

## Why the size rule

Below ~40px the arms fall to one or two pixels and the animal becomes a smudge. In the chrome
(Storybook header, studio topbar, favicon) use `octopus-ink.png` as a mask so CSS can tint it, and do
not expect the full 2.2:1 subject to read at 16px.

## In the chrome

`apps/docs/.storybook/manager.ts` uses `octopus.png` as the manager's `brandImage`, served by the
`staticDirs` mapping in `main.ts` (`../static` → `/`).

## Provenance

The current source is an engraving supplied by the project owner (2026-12-14). Recorded here because the
previous file carried an unresolved note: a stock or scraped image cannot ship in a published package
or the site without a licence, and a purely AI-generated one is not copyrightable in several
jurisdictions — fine for decoration, not for a mark meant to be defended.
