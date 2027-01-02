# @patricktabar/redrick-react-charts

## 0.37.0

### Patch Changes

- @patricktabar/redrick-tokens@0.37.0

## 0.36.0

### Patch Changes

- @patricktabar/redrick-tokens@0.36.0

## 0.35.0

### Patch Changes

- @patricktabar/redrick-tokens@0.35.0

## 0.34.0

### Patch Changes

- @patricktabar/redrick-tokens@0.34.0

## 0.33.2

### Patch Changes

- @patricktabar/redrick-tokens@0.33.2

## 0.33.1

### Patch Changes

- @patricktabar/redrick-tokens@0.33.1

## 0.33.0

### Patch Changes

- @patricktabar/redrick-tokens@0.33.0

## 0.32.1

### Patch Changes

- @patricktabar/redrick-tokens@0.32.1

## 0.32.0

### Patch Changes

- @patricktabar/redrick-tokens@0.32.0

## 0.31.0

### Patch Changes

- bd52a55: ActivityRing: the centre figure is set in the code face.
  
  `78%` was set in `--rdk-font-family-display`; in the middle of a ring it is a reading, not a headline, and code
  gives every digit the same advance so a value that ticks up does not shiver. Weight 600 → 500, which is where
  the mono face reads at 24px. The caption under it stays in the label face.
- @patricktabar/redrick-tokens@0.31.0

## 0.30.0

### Patch Changes

- @patricktabar/redrick-tokens@0.30.0

## 0.29.0

### Patch Changes

- Updated dependencies [4fe65e1]
  - @patricktabar/redrick-tokens@0.29.0

## 0.28.0

### Minor Changes

- 34181c2: Charts no longer animate their series unless asked.
  
  Recharts draws every series in by default: the line's `stroke-dasharray` starts at zero and grows, a
  bar rises from the baseline, an area wipes open. Three problems, none of them obvious from reading the
  wrapper:
  
  - **The plot is unreadable while it draws.** A screenshot taken two seconds after mount can catch two
    dots at the left edge of a line chart and nothing else, which is a shape that reads as "no data".
  - **`prefers-reduced-motion` does not reach it.** The animation is inline JS on the SVG, not a CSS
    transition, so the media query in `charts.css` that turns off the beam and the tooltip rotation has
    no effect on it.
  - **It makes every visual baseline a race.** Two captures of the same chart differ by whatever frame
    they landed on.
  
  `LineChart`, `BarChart` and `AreaChart` take `animate` (default `false`). A consumer that wants the
  draw-in passes `animate` and gets exactly the previous behaviour. Nothing else about the components
  changes — same markup, same tokens, same table fallback.
  
  Calling it out as consumer-visible: a dashboard that relied on the draw-in will stop animating on
  upgrade, and that is the point of the change rather than a side effect.

### Patch Changes

- Updated dependencies [55c9cd4]
  - @patricktabar/redrick-tokens@0.28.0

## 0.27.1

### Patch Changes

- @patricktabar/redrick-tokens@0.27.1

## 0.27.0

### Patch Changes

- @patricktabar/redrick-tokens@0.27.0

## 0.26.0

### Patch Changes

- @patricktabar/redrick-tokens@0.26.0

## 0.25.1

### Patch Changes

- @patricktabar/redrick-tokens@0.25.1

## 0.25.0

### Patch Changes

- Updated dependencies [a095948]
  - @patricktabar/redrick-tokens@0.25.0

## 0.24.0

### Patch Changes

- @patricktabar/redrick-tokens@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies [7c84276]
- Updated dependencies [4c192fc]
  - @patricktabar/redrick-tokens@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies [51a58d8]
  - @patricktabar/redrick-tokens@0.22.0

## 0.21.0

### Patch Changes

- @patricktabar/redrick-tokens@0.21.0

## 0.20.1

### Patch Changes

- 9ad9eb1: Docs only. The site serves `/docs` from the last release's snapshot, so the Charts section page — and the gallery that
  now lists the seven chart families at all — does not exist at the path readers land on until a release carries it. This
  patch publishes no runtime change: the tarballs differ from 0.20.0 in the version string and the changelog, and the
  site's `next` snapshot becomes the default.
- Updated dependencies [9ad9eb1]
  - @patricktabar/redrick-tokens@0.20.1

## 0.20.0

### Patch Changes

- Updated dependencies [38772be]
  - @patricktabar/redrick-tokens@0.20.0

## 0.19.0

### Patch Changes

- @patricktabar/redrick-tokens@0.19.0

## 0.18.0

### Patch Changes

- @patricktabar/redrick-tokens@0.18.0

## 0.17.1

### Patch Changes

- @patricktabar/redrick-tokens@0.17.1

## 0.17.0

### Patch Changes

- @patricktabar/redrick-tokens@0.17.0

## 0.16.0

### Patch Changes

- @patricktabar/redrick-tokens@0.16.0

## 0.15.0

### Patch Changes

- @patricktabar/redrick-tokens@0.15.0

## 0.14.0

### Patch Changes

- @patricktabar/redrick-tokens@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [0a826a8]
  - @patricktabar/redrick-tokens@0.13.0

## 0.12.0

### Minor Changes

- `Beam` — a light that travels the path it draws. The dash rides `pathLength="100"`, so a short edge and a long one are crossed at the same speed, and one dash equals one period, so the loop has no seam. Round caps and a shadow in the light's own colour carry the glow. Reduced motion parks the light mid-edge instead of removing it, because an edge without its light is still an edge, and a drawing that changes shape when the system asks for less movement is a different drawing.


## 0.11.0

### Patch Changes

- @patricktabar/redrick-tokens@0.11.0

## 0.10.0

### Patch Changes

- @patricktabar/redrick-tokens@0.10.0

## 0.9.0

### Patch Changes

- @patricktabar/redrick-tokens@0.9.0

## 0.8.0

### Patch Changes

- @patricktabar/redrick-tokens@0.8.0

## 0.7.1

### Patch Changes

- @patricktabar/redrick-tokens@0.7.1

## 0.7.0

### Minor Changes

- 15dcb5f: `AreaChart` fills each series with a vertical gradient instead of a flat wash: the series colour at 32% on
  the line, 2% at the baseline. A flat 18% fill reads as a coloured block; the gradient reads as volume.
  
  Each chart gets its own gradient ids (`useId`, stripped of the colons React inserts), so two charts on one
  page no longer share `url(#rdk-area-0)` — the second would have painted the first's colours.

### Patch Changes

- Updated dependencies [c80367c]
- Updated dependencies [4840cc1]
  - @patricktabar/redrick-tokens@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [3c3e30c]
- Updated dependencies [a1e6b37]
- Updated dependencies [d0eed6e]
  - @patricktabar/redrick-tokens@0.6.0

## 0.5.0

### Patch Changes

- @patricktabar/redrick-tokens@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies [da80470]
- Updated dependencies [0c402ae]
  - @patricktabar/redrick-tokens@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies [1ddc44b]
- Updated dependencies [29b4b68]
- Updated dependencies [984e58b]
  - @patricktabar/redrick-tokens@0.3.0

## 0.2.0

### Minor Changes

- dad9eae: Charts follow document direction: under `<html dir="rtl">` the time axis runs right-to-left and the
  value axis moves to the right edge, with the plot margins mirrored to match. Direction is read from
  the document and re-read if `dir` changes.
- 9aa1d6e: - `ScatterChart` for two measured values against each other, with the same axes, tooltip, legend and
    table fallback as the other shapes, and the same RTL mirroring.
  - `sequential` on `BarChart` colours ordered bars with the five-step sequential ramp, so intensity
    can carry meaning without leaving the palette.
  - `sequentialStep(index, total)` maps a position in an ordered series onto that ramp.

### Patch Changes

- 384501b: Value-axis ticks format through the first series' `format`, falling back to `Intl` thousands
  separators, so an axis reads `$32,000` where it used to read `32000`. The data-table disclosure draws
  its own arrow (it inherits colour, rotates on open and respects reduced motion) instead of showing the
  native `<details>` triangle.
- Updated dependencies [7027a05]
- Updated dependencies [d8eafe5]
- Updated dependencies [54784fb]
- Updated dependencies [5bc8702]
- Updated dependencies [bb7d752]
- Updated dependencies [ee8e5af]
- Updated dependencies [057359c]
- Updated dependencies [df9a482]
- Updated dependencies [2973463]
- Updated dependencies [e8e1cbd]
- Updated dependencies [384501b]
- Updated dependencies [c750698]
- Updated dependencies [0ef6dea]
- Updated dependencies [a658644]
- Updated dependencies [ca802e8]
  - @patricktabar/redrick-tokens@0.2.0
