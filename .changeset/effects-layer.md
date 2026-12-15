---
'@patricktabar/redrick-react': minor
---

An effects layer: `data-rdk-fx='glow | border-spin | shimmer'`.

Three surface treatments, no props and no JavaScript — an attribute on an element the consumer already has.
Colours come from `--rdk-color-*`, durations from `--rdk-motion-loop-*`, and `--rdk-fx-color` /
`--rdk-fx-duration` / `--rdk-fx-spread` / `--rdk-fx-ring` override one element.

- `glow` is a radial halo masked to the band outside the element, so nothing is painted over the surface it
  decorates. `border-spin` is a conic gradient masked to the edge; it animates a registered `--rdk-fx-angle`
  (`@property`), because rotating the pseudo would rotate the corners off the element. Where `@property` is
  unsupported the keyframe flips between `0deg` and `360deg`, which paint the same gradient — the static state,
  not a jump.
- `shimmer` sweeps a block and, with `data-rdk-fx-target='text'`, the same sweep clipped to glyphs.
- Every effect stops under `prefers-reduced-motion`; the shapes stay.

The skeleton's sweep is now the layer's `rdk-fx-shimmer` keyframe rather than a copy of it.
