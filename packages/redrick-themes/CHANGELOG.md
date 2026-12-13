# @patricktabar/redrick-themes

## 0.6.0

### Minor Changes

- a1e6b37: Status colours now belong to the family instead of being one constant set shared by all fourteen. Each
  family picks its temperature inside a hue band — info 235–270°, success 135–170°, warning 58–88°, danger
  12–42° — staying at least 18° from its own accent and 30° from another status; the shipped neutral ramp
  keeps a third of its cast (`neutralChroma` 0.35) so the canvas comes back to near-neutral.
  
  `vercel` is now `graphite` and `carbon` is now `jade`: the palette names a material, not a company.
  
  `redrick-themes` exports `seedAtHue` and `hueOf`, the two primitives the preset generator uses to place a
  status seed.
- d0eed6e: The text ramp is three steps, not two names for the same grey.
  
  `--rdk-color-fg-subtle` moves from neutral-10 (5.3:1 on the canvas) to **neutral-9 (4.2:1)** and becomes the
  tertiary step for **large text only** — 24px and above, or 18.66px bold, where AA asks 3:1. The ramp now
  reads 16.4 → 6.4 → 4.2, and each step is visibly its own.
  
  Everything smaller that used `fg-subtle` — 52 declarations across 29 component stylesheets, almost all of
  them 11–12px meta text — now uses `fg-muted`, because 4.2:1 is under the 4.5 small-text floor. The
  `Text` tone API keeps `tone="subtle"`; that is what the token is for, and it is the caller's job to use it
  at a size where it is legible.
  
  The audit gains a pair — `tertiary text on canvas (large)` at 3:1 — so the rule is measured rather than
  described, and `auditTheme` now rejects a tertiary step below that floor.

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

### Minor Changes

- 1ddc44b: Neutral chroma is a facet. `neutralChroma` (0–1, default 1) multiplies the OKLCH chroma of the neutral
  ramp only — accent, success, warning, danger and info keep theirs — and is applied before the gamut clamp.
  At the default every shipped preset regenerates byte-identical, so existing themes, links and token sheets
  do not move; at 0 the neutrals are a true grey (C ≤ 0.002).
  
  Shipping with it: **`vercel`** (light + dark), the neutral reference — near-zero chroma neutrals, thin
  borders, one restrained accent (`#737373` / `#0070f3`). The preset library is now 28 variants across 14
  families, and the regenerated preset files pick up the `info` ramp the emitter gained after 0.2.0 — that
  diff is a catch-up, not a colour change to the existing families. The Studio gains a «Neutral chroma»
  slider that travels in the share link, the DTCG export and Copy CSS; `generate_theme` accepts the facet
  and `get_preset` reports the value the family was generated with.
- 29b4b68: The theme runtime moved to where the dependency graph wants it: **`@patricktabar/redrick-tokens/runtime`**
  (`applyTheme`, `applyThemeScript`, `resolveScheme`, `storedScheme`, `setScheme`). It had landed in
  `redrick-themes`, but `useTheme` has to live in `redrick-react`, and making the component library depend on the
  generator would pull `culori` and `zod` into every consumer of a button. `redrick-tokens` is already a
  dependency of both. **`@patricktabar/redrick-themes/runtime` is removed** (pre-1.0, no external consumer).
  
  New: **`@patricktabar/redrick-react/theme`** — `useTheme({ storageKey, attribute? })`, hydration-safe: it starts
  on `system` and applies the stored choice in an effect, so the server and the first client render agree.
- accc2ea: `@patricktabar/redrick-themes/runtime`: the half a generator cannot own. `applyTheme(choice, { storageKey })`
  paints `data-rdk-scheme` and `color-scheme` on the root, keeps a live listener while the choice is `system`,
  and returns a teardown; `applyThemeScript(...)` is the same rule as a string for a pre-paint inline `<script>`,
  so the first paint is already the right scheme. `storageKey` is required — a multi-tenant consumer namespaces
  it, and a library that picks a global key collides with the next one. No React and no DOM at import time.
- ca87073: `emitThemePair({ id, light, dark })`: one stylesheet for a theme family, with the scheme contract the runtime
  will use — `[data-rdk-theme="<id>"]` for light, `[data-rdk-theme="<id>"][data-rdk-scheme="dark"]` for dark,
  and `color-scheme` declared in each block. Two files with the same selector cannot be told apart, which is why
  every consumer was hand-wrapping the switch. The per-scheme `css` from `generateTheme` is unchanged, so the
  two-file output stays available. `GeneratedTheme` also exposes the `primitives` it resolved, which is what
  lets the pair emitter rebuild the same declarations.

### Patch Changes

- Updated dependencies [1ddc44b]
- Updated dependencies [29b4b68]
- Updated dependencies [984e58b]
  - @patricktabar/redrick-tokens@0.3.0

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
