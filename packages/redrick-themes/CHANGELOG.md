# @patricktabar/redrick-themes

## 0.2.0

### Minor Changes

- e8e1cbd: **The default theme is red.** `redrick-light` and `redrick-dark` are generated from `#6f6764` (warm grey)
  and `#cc2936` (vermilion) instead of violet-grey and indigo: accent `#c33a3f` light and `#e25858` dark,
  ink `#13100f`, and 5.1:1 on the accent. Nothing consumes the packages yet, so this is a visual change, not
  a migration — but every screenshot, `DESIGN.md` and preset in `apps/` moves with it.
  
  **Surfaces take a cast from the accent.** `synthesizeScale` accepts an optional `SurfaceTint`; the theme
  generator passes the accent hue, leans the whole neutral ramp 35% toward it and adds chroma to the first
  four steps. Redrick's page becomes `#fef3f0` with `#fffbfa` cards; Kanagawa's surfaces come out cool
  blue. Borders lean with the surfaces, because a pink card beside a violet border reads as two greys.
- f43f1d2: `typography` facets now carry all three families (`sans`, `serif`, `mono`) and default to the shipped
  trio instead of generic system stacks, so a generated theme no longer silently ships `system-ui`.
  The emitter also restates every role token that names a family (`--rdk-font-family-headline-*`,
  `-display-*`, `-body-*`, …) inside the theme block: those resolve their `var(--rdk-font-family-serif)`
  on `:root`, so setting the family on a subtree changed nothing without this.

### Patch Changes

- bb7d752: Dialogs gain `Dialog.Header`, an opt-in `dividers` panel that runs full-bleed rules under the header
  and over the footer, a `glass` panel fill, and a `shade` on the overlay: `flat`, `blend` (top-to-bottom
  gradient) or `glass` (frosted scrim). The title is sans — `title-lg` no longer inherits the headline
  serif, because a dialog title announces a task rather than setting a scene.
  
  Surfaces become shared behaviour: `data-rdk-surface='glass|glass-thin'`,
  `data-rdk-scrim='flat|blend|glass'` and two gradient washes, backed by a real blur scale
  (`--rdk-blur-sm|md|lg|xl`) plus glass fill, glass highlight, and scrim top/bottom stops.
- df9a482: The preset library is real: **24 audited variants** across 12 families (redrick, kanagawa, rose-pine,
  forest, ember, ocean, plum, slate, sand, crimson, carbon, violet), each in light and dark.
  
  - `tools/presets.ts` generates every variant from two seeds, writes the DTCG override files and the
    manifest, and exits non-zero if any variant fails the contrast audit.
  - `@patricktabar/redrick-tokens/themes/index.css` imports all variants in one line, and
    `presets.json` ships the manifest so a theme switcher reads ids and schemes from the package.
  - The engine now falls back to pure black or white when a hue-preserving contrast nudge stalls; two
    accent-on-solid pairs (forest, carbon) were stuck at 4.06:1 against a 4.5 requirement.
  - `apps/example` switches themes from the rail using that manifest, so a preset change is visible
    across every page instead of in swatches.
- f6723a2: A generated theme now restates the tokens derived from the three scales (`--rdk-space-*`,
  `--rdk-radius-*`, `--rdk-font-size-*`, `--rdk-icon-size-*`) with the theme's factors applied. Those
  tokens are resolved where they are declared — on `:root` — so setting `--rdk-scale-radius` alone had no
  effect on an element that inherits the already-resolved value: Density, Radius and Type scale changed
  nothing in the studio canvas, and the exported CSS carried the same defect for any theme scoped to a
  subtree. `redrick-themes` now reads the built token list from `@patricktabar/redrick-tokens` to derive
  them, so the two packages cannot drift.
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
