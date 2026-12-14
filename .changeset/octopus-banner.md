---
'@patricktabar/redrick-react': minor
---

The console banner draws the octopus, in four tones of one hue.

The art is the mark itself — the engraved octopus — mapped onto the ramp ` ░▒▓█` at 100 columns and 23
rows, two pixel rows per character. Each glyph prints in its own density of the accent (`rgba` at 28 /
46 / 70 / 100%), so the drawing carries shadow and light: one flat colour turns the same shapes into a
silhouette that loses the animal's form. On a dark console the tones switch to white — the red cannot
read there — and `line-height: 0.8` keeps the rows tiling instead of leaving a seam between block
glyphs. Paper is printed unstyled, so the message costs one `%c` per run of equal density, not per cell.

**Breaking:** `WORDMARK` is now `ART`. The old name described block letters that no longer exist; the
constant is exported so tests and stories can assert the art, and nothing else in the API moved.
