# @patricktabar/redrick-themes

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

### Minor Changes

- 4b8de2e: Themes: an `inkTint` facet, and the Studio opens at 25.
  
  `inkTint` (0–40) mixes `accent.11` into `fg.default`, `fg.muted` and `fg.subtle` in OKLCH, so a page
  belongs to its family instead of sitting in neutral ink. Only the three ink steps move: surfaces and
  borders keep the neutral ramp. 0 is the default and is byte-identical to what shipped before the facet
  existed, so every preset and every theme generated earlier is unchanged.
  
  The mix keeps each step's lightness, so it inverts on its own in dark: `accent.11` is light there, and
  the text warms instead of darkening. Contrast holds at every level — measured on ember at 40%, the
  ceiling: 13.6:1 for `fg.default` and 7.0:1 for `fg.muted` in light, 11.8:1 and 8.9:1 in dark, against
  floors of 7 and 4.5.

### Patch Changes

- 4ac9748: Themes: a generated theme emits every tone role the token build ships.
  
  `tone.*.border-quiet` and `tone.*.on-subtle` were in the token build and in the shipped presets, but not
  in `ROLE_STEP` — so `generateTheme` left those two declarations out. Inside a generated theme a chip took
  its fill from the theme and its border and ink from `:root`: a green tag with a red outline after switching
  preset in the Studio.
  
  Both roles now come from the same ramp steps the tokens use (`border-quiet` = step 7, `on-subtle` =
  step 10), and a test walks every `--rdk-tone-*` the token build ships and fails if the generator omits one.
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

- 55c9cd4: color-picker: a selection token, one mark, and a panel that states its own width
  
  `ColorPicker` gets the redesign #377 asked for, and the token it needed had no home before now.
  
  **The token.** `--rdk-color-selection` aliases `color.fg.default` in DTCG, in the token build and in
  `emit.ts`, so a scoped theme does not inherit the root's value. It is not `neutral-12`: the generator is
  allowed to nudge `fg.default` for contrast, and a ring one increment away from the ink beside it is a
  mistake waiting for a diff.
  
  **One mark.** Cursors and the selected preset now share a ring plus an inner hairline, and the preset
  carries a check — a shape the focus ring does not have, because in graphite `focus.ring` and `fg.default`
  are the same hex and colour alone would not tell them apart. Focus keeps `--rdk-color-focus-ring`.
  
  **The panel.** A stated 248px width with a 2:1 area and an inset ring, so the same component is not a
  letterbox in one container and a portrait slab in another; the hex field stretches instead of being the
  only fixed-width element; three groups (colour, numbers, presets) instead of four equally spaced
  siblings; the dead `orientation` declaration is gone.
  
  **Two readouts, computed here.** `ColorPicker.Value` prints OKLCH (read-only: the field is the editable
  one) and `ColorPicker.Contrast` prints the ratio against the canvas with its WCAG verdict, from fifteen
  lines of relative luminance — no colour library.
  
  **Presets as a prop.** `presets?: { value, label }[]` on `ColorPicker.Root`, rendered by the popover
  with their step and job, and bound to the picker's colour so a preset is a real choice. Alpha is out of
  scope by decision: the ramps are opaque and a picker that emits alpha would produce a value the theme
  cannot store.
- 9864d72: The 12-step contract is now a value you can read, and a theme reports how it bent.
  
  `generateTheme` used to describe the step contract in twenty-seven `at(tone, step)` literals that nothing
  outside the emitter could see. `STEP` is that table, exported, and the emitter now reads its numbers from
  it — so the ramp a consumer paints and the ramp the generator resolves cannot disagree.
  
  New exports:
  
  - `bandMap(tone, scheme, family)` — twelve `BandChip`s for one ramp: the job each step backs, every job
    where a step carries several, the holes no token claims, and the block a grayscale family collapses
    into. `unassignedRuns` gives the holes as spans (`6–7` is one gap, not two), `unassignedSteps` flattens
    them, `jobOf` names a single token's job.
  - `STEP`, `ROLE_STEP`, `RAMP_JOBS`, `stepFor`, `rampOf`, `resolveStep`, `NOT_RAMP_BACKED` — the table and
    the two functions that resolve a token through it, with the exemptions declared rather than implied.
  - `resolveContrast(fg, bg, target)` — `ensureContrast`'s result, plus `deltaL`, `steps` and `settled`
    (`as-seeded` / `nudged` / `collapsed` / `stalled`). `ensureContrast` keeps its signature.
  - `SURFACE_LADDER`, `TONES`, and the types `BandChip`, `StepRun`, `RampJob`, `StepRef`, `StepEntry`,
    `SurfaceRole`, `Tone`, `Nudge`, `ContrastResolution`, `ContrastSettle`.
  
  Changed, additively:
  
  - `GeneratedTheme.nudges` — every contrast-guarded token with how far it moved, probes that did not move
    included: "AA with nothing bent" and "AA because sixteen inks were bent into place" are different facts.
  - `ContrastPair.fgValue` / `.bgValue` — the two colours, resolved. `fg` and `bg` stay the token paths, so a
    renderer that paints them gets a transparent swatch and no error.
  - `ContrastPair.margin` — `ratio - required`, the number that actually varies across the shipped families.
  
  No behaviour change: all 28 variants emit byte-identical `tokens` and `css` before and after.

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

### Minor Changes

- e53d58e: A generated theme can choose its label colour: `support` in the facets.
  
  Absent, nothing changes — the theme keeps deriving `color.support.10` from the accent (the hue rotated 40° on the warm side),
  which is the rule every preset follows. Present, that hex becomes both `color.support.10` and `color.fg.label`, and it is
  audited like every other ink: `label on canvas` is now one of the pairs `generateTheme` reports, at 4.5:1, so a colour
  somebody picked by hand cannot ship under an "all pass" header it did not earn.
  
  The Theme Studio takes it where it belongs: a **Support** control under Accent, showing the derived value before anyone
  overrides it, cleared along with the alias when a family preset is applied. Its demo page header now carries an eyebrow, so
  the label role is visible on the theme you are building rather than only in the contrast panel.
- fbf55e6: The type system is no longer closed: a theme may bind any role to its own family.
  
  `typography.roles` in the facets is a partial record of role id → CSS stack — `display-lg`, `headline-*`,
  `title-*`, `body-*`, `label-*`, `code`. A role that names a stack gets `--rdk-font-family-<role>` emitted with it;
  a role that says nothing keeps the three slots (`sans`, `serif`, `mono`) as its default, so **every theme written
  before this field existed renders byte-identically**. Keys are the role ids the token build ships, and a typo is a
  schema error rather than an ignored entry.
  
  Why: display and body are different reading tasks. A masthead at 4rem is scanned for shape, a paragraph at 1rem is
  read line by line, so a theme can set a display serif and a body serif that need not be the same face — which the
  three slots could not express. Aliases follow: overriding `body-md` moves `body-sm` with it, as it did in the token
  graph. `overline` has no family token of its own (it inherits `label-sm`), so an entry for it is accepted and emits
  nothing.
  
  The Theme Studio gains a **Families per role** control — one row per group (display, headline, title, body, label,
  code), first option «theme default» — and every family select now renders each option in the typeface it names.

### Patch Changes

- a095948: The label role clears 4.5:1 on the rail, in every preset.
  
  `color.fg.label` was tuned against the canvas and then worn on `bg.sunken` — the surface a group heading actually sits on — where eight of the fourteen light presets measured between **3.95 and 4.48**: redrick 4.45, ember 4.48, jade 4.34, slate 3.95, atelier 4.39, plum 3.95, rose-pine 4.31, violet 3.96.
  
  Each of those now sits at 4.60–4.66 on the rail, and the canvas gets *more* than it had (5.71–5.74). Nothing else about the colour moved: the hue and chroma are untouched, only the lightness comes down half a step, which is why the eyes read it as the same terracotta rather than a new colour.
  
  For themes generated on the fly — the Studio, the MCP server, a consumer's own — the support seed moves from L .52 to L .50 in the light scheme, which buys 4.73–5.03 across the set on the same surface.
  
  `packages/redrick-tokens/test/label-on-the-rail.test.ts` guards it: every preset, both surfaces, 4.5:1, read from the tokens rather than from a rendered page.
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

- c80367c: `graphite` is a grayscale theme now, not a grey theme with a blue accent.
  
  Its accent is no longer a ramp of its own. A new facet — `accentAlias: 12` — makes the generator read the
  accent out of the neutral ramp: `accent.1…7` are the matching neutral steps, `accent.8…12` are all
  `neutral.12`. The emitted file carries that as an alias rather than a hex,
  `--rdk-color-accent-9: var(--rdk-color-neutral-12)`, so a primary button, a link, a focus ring and a
  selected tab are the same ink as the text (`--rdk-color-fg-default`, also `neutral.12`). The chart series,
  the sequential ramp and the mesh material follow: eight greys spaced from the ink to the 3:1 floor, a
  neutral wash, and status colours as the only hue on the page. AA holds in both schemes — body text
  16.42:1 light / 15.64:1 dark, muted 6.38 / 9.88, control border 3.21 / 3.49, focus ring 16.42 / 15.64.
  
  The theme emitter also makes the per-variant files self-contained per scheme, and the claim is now
  guarded: a build test walks all 28 `*-light.css` / `*-dark.css` files, requires every role `tokens.css`
  declares on `:root` to be declared in the theme's own block, resolves the `var(--rdk-…)` chains inside
  that block, and reads `bg-canvas`, `fg-default`, `border-default` and `bg-field` back as hexes — a block
  that left a role to `:root` now fails by name instead of rendering light on a dark page. Each file also
  declares `color-scheme` (the pair files already did), which is the one part of "dark" a ramp cannot
  paint: native controls, scrollbars and `light-dark()` in a 0.6.0 dark theme resolved to `color-scheme:
  normal`, i.e. light.
  
  Every other family's emitted colour values are unchanged — regenerating the presets changed only
  `graphite/{light,dark}.json`, and the tokens CSS stays within its budget (203.1 kB against 224 kB). All
  28 variant files gain the `color-scheme` declaration; nothing else in them changed.

### Patch Changes

- e6f5e39: `generateTheme` restates every `--rdk-font-family-*` role from the token's **name**, not by comparing its
  value with the default stack.
  
  A theme scoped to a subtree (`[data-rdk-theme]`) has to restate the family roles, because
  `--rdk-font-family-body-md` resolves its `var(--rdk-font-family-sans)` on `:root`. The restatement picked a
  role by byte-comparing the token's default value with the default stack, so it only held while a role's
  stack was character-for-character the shipped one: restate a stack with a different tail — the studio's own
  facets do — and those roles silently stopped following the choice, leaving half the page in Inter.
  `display`/`headline` now map to serif, `mono`/`code` to mono, everything else to sans, by name. Output for
  the shipped themes is byte-identical.
- Updated dependencies [c80367c]
- Updated dependencies [4840cc1]
  - @patricktabar/redrick-tokens@0.7.0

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
