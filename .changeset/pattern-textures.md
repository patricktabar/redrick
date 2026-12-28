---
'@patricktabar/redrick-react': minor
'@patricktabar/redrick-mcp': patch
---

Pattern: the reference SVG geometry for the textures, three new variants, and a grain that reads.

- 15 of the 18 textures are now SVG masks carrying the reference patterns' own geometry (percent-encoded data URIs filled with `--rdk-pattern-ink`): `polka-dots`, `tiny-checkers`, `stripes`, `noise`, `texture`, `graph-paper`, `diagonal-lines`, `diagonal-stripes`, `squares`, `plus`, `hideout`, `hexagons`, `rain`, `bank-note`, `eyes`. `grid`, `dots` and `checkers` stay gradients. Each tile keeps its SVG's aspect at `size = 16px` (28×49 hexagons, 100×20 bank notes, 40×1 stripes).
- New variants: `polka-dots`, `tiny-checkers`, `squares`.
- `noise` was in the variant list with no CSS rule at all, so the surface rendered empty. It is now fractal noise — `feTurbulence` with `stitchTiles`, the red channel as alpha and a linear contrast boost — turned into a mask in the ink token: a grain that reads at any `size`, and, layered over a gradient with `mix-blend-mode: overlay` and a white or black ink, a grainy gradient.
- `test/pattern.test.tsx`: every variant has a rule that draws something, the grain uses `feTurbulence`, every mask data URI is a standalone SVG with its namespace and a tile box, and each masked variant keeps its SVG aspect.
- Registry: `pattern` is tested; inventory snapshot `0.32.0` (106 families, 68 tested, 38 built).
- Docs: eighteen variants, the grain and grainy-gradient recipe, `GrainOnGradient` story.
