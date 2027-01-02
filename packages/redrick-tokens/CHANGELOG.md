# @patricktabar/redrick-tokens

## 0.37.0

No changes in this release.

## 0.36.0

No changes in this release.

## 0.35.0

No changes in this release.

## 0.34.0

No changes in this release.

## 0.33.2

No changes in this release.

## 0.33.1

No changes in this release.

## 0.33.0

No changes in this release.

## 0.32.1

No changes in this release.

## 0.32.0

No changes in this release.

## 0.31.0

No changes in this release.

## 0.30.0

No changes in this release.

## 0.29.0

### Minor Changes

- 4fe65e1: tokens: a theme is named by `data-rdk-theme`, and only by that
  
  Every scheme-variant stylesheet carried its own declarations twice: once under `[data-rdk-theme="ember-light"]`
  and once, byte for byte, under `[data-rdk-palette="ember"][data-rdk-scheme="light"]`. The second block existed
  for a palette+scheme contract that was never documented and never used — on `main` the attribute pair appeared
  only in `build.mjs` and in a test asserting the two blocks were equal. Because every family's default variant
  *is* its own light and dark, the copy could not diverge; it only cost parse time and bytes.
  
  Removed. `data-rdk-palette` no longer matches, and the `rdk.theme.family` layer is gone from the layer order.
  A consumer that wants to switch by family and scheme maps the pair onto the id `presets.json` already
  publishes. Files are half the size (`ember-light.css` 55.1k → 27.5k) and a theme load parses 427 declarations
  instead of 854.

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

## 0.27.1

No changes in this release.

## 0.27.0

No changes in this release.

## 0.26.0

No changes in this release.

## 0.25.1

No changes in this release.

## 0.25.0

### Patch Changes

- a095948: The label role clears 4.5:1 on the rail, in every preset.
  
  `color.fg.label` was tuned against the canvas and then worn on `bg.sunken` — the surface a group heading actually sits on — where eight of the fourteen light presets measured between **3.95 and 4.48**: redrick 4.45, ember 4.48, jade 4.34, slate 3.95, atelier 4.39, plum 3.95, rose-pine 4.31, violet 3.96.
  
  Each of those now sits at 4.60–4.66 on the rail, and the canvas gets *more* than it had (5.71–5.74). Nothing else about the colour moved: the hue and chroma are untouched, only the lightness comes down half a step, which is why the eyes read it as the same terracotta rather than a new colour.
  
  For themes generated on the fly — the Studio, the MCP server, a consumer's own — the support seed moves from L .52 to L .50 in the light scheme, which buys 4.73–5.03 across the set on the same surface.
  
  `packages/redrick-tokens/test/label-on-the-rail.test.ts` guards it: every preset, both surfaces, 4.5:1, read from the tokens rather than from a rendered page.

## 0.24.0

No changes in this release.

## 0.23.0

### Minor Changes

- 7c84276: The `overline` type role, and the two eyebrows that disagreed about it.
  
  `overline` is a label for what follows: the line above a page title, a card's eyebrow. It is `label-sm`'s family, size and
  weight, with `text-transform: uppercase` and `letter-spacing: var(--rdk-letter-spacing-overline)` — a new token at `0.08em`,
  almost twice `label-sm`'s `0.046em`, because caps have no lowercase to carry the eye between letters.
  
  It exists because `text-transform` is a transformation, not a value: no design token can carry it, so the role has to live in
  CSS. That is also what stops each place that wants an overline from inventing its own numbers — `Page.Header` used weight 600
  and `0.08em`, `Card.Header` used 500 and `0.04em`. Both now use the role.
  
  `Text` accepts `role='overline'`; `TEXT_ROLES` includes it. Visible change: a card's eyebrow is now heavier and more tracked
  than it was — the two headers agree, which is the point.
- 4c192fc: A support colour per family, and the eyebrow that uses it.
  
  Every preset now carries `color.support.10` — a quieter second voice resolved from its own accent (+40° on the warm side
  at the eyebrow's lightness, nudged clear of the semantic ramps), and a step of its own ramp where the accent is a neutral.
  `--rdk-color-fg-label` aliases it, so a label belongs to the family it is printed in instead of borrowing the accent or a
  semantic tone.
  
  `Page.Header` gains an `eyebrow` slot, and `.rdk-page__eyebrow` is the overline style: sans, `label-sm`, `0.08em`
  tracking, uppercase. `Avatar` and the tone roles are untouched.

## 0.22.0

### Minor Changes

- 51a58d8: The `current` cue ring is a token now, and the clearance it needs is stated instead of implied.
  
  `--rdk-elevation-ring-cue` (3px, 14% accent-9) and `--rdk-elevation-ring-cue-soft` (7%, for an already-bordered field),
  plus `--rdk-elevation-ring-cue-width` so a surface that borrows the recipe can read the number it has to clear. `Stepper`
  and `Editable` use them; `Avatar`'s double ring stays as it was and its file now says why — it is a mask between stacked
  faces, not a state.
  
  No pixels changed: the shadows keep the 3px they always had. What changed is that the width appears once, the docs say
  8px of air rather than 2 (a 3px ring needs 3px, not 2), and a test fails if a shadow stops referencing the width token.

## 0.21.0

No changes in this release.

## 0.20.1

### Patch Changes

- 9ad9eb1: Docs only. The site serves `/docs` from the last release's snapshot, so the Charts section page — and the gallery that
  now lists the seven chart families at all — does not exist at the path readers land on until a release carries it. This
  patch publishes no runtime change: the tarballs differ from 0.20.0 in the version string and the changelog, and the
  site's `next` snapshot becomes the default.

## 0.20.0

### Minor Changes

- 38772be: `--rdk-chart-track` — the fill for the part of a bar that has not happened yet: a progress row, a schedule, a budget
  consumed.
  
  The sheet had no track role, so a consumer hardcoded one (`#ddd2c0`), and every reactive candidate was wrong:
  `--rdk-chart-sequential-1` and `--rdk-chart-grid` measure 1.16:1 and 1.24:1 against the light card — a 6px bar you
  cannot see — while the categorical seeds are all saturated. The invariant choice is an accident of light mode: on dark
  the "future" segments come out louder than the filled ones (13.47:1 against 10.70:1), which inverts what the row means.
  
  The role wants about 1.5:1 against the card face in **each** scheme, which is `--rdk-color-neutral-5` in both. An alias,
  not a new ramp step: the value already exists in both ramps, and a border token used as a fill is not a role.
  
  The Charts page says when to reach for it and when not to: the track is the same quantity seen unfilled, and the moment
  the empty part is a different *thing* — a target, a capacity, an estimate — it is a second series and takes a
  categorical colour.
  
  The Stepper page now states the constraint that made this visible: the `current` ring is 3px outside the box and needs
  2px of surrounding space, so the recipe cannot be borrowed onto a 6px bar in a 4px gap.

## 0.19.0

No changes in this release.

## 0.18.0

No changes in this release.

## 0.17.1

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.0

No changes in this release.

## 0.15.0

No changes in this release.

## 0.14.0

No changes in this release.

## 0.13.0

### Patch Changes

- 0a826a8: `fg.subtle` moves from step 9 to step 10. Measured across all fourteen presets in the light scheme, step 9 reads
  4.14–4.21:1 on the canvas and 3.88–3.92:1 on a sunken surface — under the 4.5:1 floor for text, and under it by
  the same two hundredths in every theme, which is what made it an alias defect rather than a theme one. Step 10
  measures 5.22–5.28 and 4.86–4.92, still dimmer than `muted` (6.42) and far dimmer than `default` (17:1), so the
  hierarchy survives the correction.
  
  A test now computes that floor for every preset and both schemes, so the next alias that slips below it fails
  where it is introduced.

## 0.11.0

No changes in this release.

## 0.10.0

No changes in this release.

## 0.9.0

No changes in this release.

## 0.8.0

No changes in this release.

## 0.7.1

No changes in this release.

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

- 4840cc1: Inner surfaces now take their corner from the surface they sit in.
  
  Nested radius is `outer − padding`, so the step is a family, not one number:
  
  - `--rdk-radius-inset-surface` (`radius.surface − space.100`, 8px) for a select or list-box option in
    a 12px popover with a 4px list padding. The two rules used `--rdk-radius-inset` (the 4px control
    step), which is the right arithmetic for a *control* container, not for a popover.
  - Menu items already used `surface − space.100`; unchanged.
  - Enclosed tabs derive the segment from the track (`pill − space.100`) instead of restating `pill`.
  - Menu, table and calendar keep their own expression where the padding is not `space.100`: the
    calendar pads its popover by 12, so its day cells are `surface − space.300` (0px), not a guessed 4.
  - The data table paints a row's highlight on its cells, so the header and the last row carry the
    frame's radius; the highlight no longer depends on the scroll box clipping it into shape.
  
  `tools/size-budget.json`: redrick-react CSS 82.0k → 83.0k. Main was already 0.26k over the old
  budget; this family adds 0.28k (gzip) and the check is green again.

## 0.6.0

### Minor Changes

- 3c3e30c: The four materials are tokens now, not recipes a consumer re-invents: `--rdk-material-gradient-linear`,
  `--rdk-material-gradient-mesh`, `--rdk-material-pattern-grid` (with `-grid-size`),
  `--rdk-material-pattern-hatch`, and the glass pair `--rdk-material-glass-blur` / `-surface` / `-opacity`.
  
  `--rdk-font-weight-display` (350) joins the weight scale for display type, one step below regular.
  
  A material is a composite value, so a broken reference would survive the build as a literal `{color.x}`
  and reach a browser as an invalid gradient; the build test now asserts no material ships one.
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

## 0.5.0

No changes in this release.

## 0.4.0

### Patch Changes

- da80470: The default theme on `:root` moves into `@layer rdk.theme.default`. It was written unlayered, and
  unlayered styles win over every layered one, so the `[data-rdk-theme]` variants could never override it:
  a consumer importing `redrick-react/styles.css` (which imports `tokens.css`) got redrick-light and no
  scheme switch, whatever the attribute said. Measured in the docs Storybook: with
  `data-rdk-theme="redrick-dark"` on `<html>`, `--rdk-color-neutral-2` still resolved to `#fff4f1`.
  
  `layers.css` now declares `rdk.theme.default` between `rdk.tokens` and `rdk.theme.family`, so importing
  tokens.css alone still gives redrick-light and a variant still wins over it. A test in the tokens package
  asserts the block is layered, and the css contract asserts the order.
- 0c402ae: `dist/tokens.css` parses again. The default-theme block was copied from the variant by slicing to the last
  `}` in `redrick-light.css` — which is the `@layer rdk.theme.variant` block's — so the emitted file carried
  one `}` too many. Browsers recover from it; a real parser does not: Tailwind v4 stopped on
  `tokens.css:824:1: Missing opening {`, and the consumer lost the type scale from that line on
  (`headline-lg` at 16px instead of 32px).
  
  The slice now matches braces instead of guessing, and `build.mjs` refuses to write a dist whose CSS does not
  parse: brace depth must be 0 at EOF and `postcss.parse` must accept every emitted file. The tests assert the
  same over `dist/`, so the guard cannot be bypassed by skipping the build step.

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
- 984e58b: Touch floor as a system property. `--rdk-space-touch-floor` (44 px) ships as a token, and under
  `@media (pointer: coarse)` the default and small control heights resolve to it — so every field, select,
  combo box, date field and button reaches the platform's minimum target without a consumer stylesheet
  patching it. `xs` (24 px) stays for dense table rows, which are their own target.

## 0.2.0

### Minor Changes

- 7027a05: Adds **Atelier**: a warm paper-and-terracotta theme family (neutral `#887052`, accent `#c25e3e`, olive
  success `#7a8a3c`), in light and dark. The library is now 26 audited variants across 13 families.
  
  ```
  import '@patricktabar/redrick-tokens/themes/atelier-light.css';
  document.documentElement.dataset.rdkTheme = 'atelier-light';
  ```
  
  Every preset also gains `color.overlay`, which the theme block previously left to `:root`.
- 54784fb: Every single-line form family accepts `size` (`sm` / `md` / `lg`), published as `data-size` and mapped
  onto `--rdk-space-control-height-sm|md|lg` — 28 / 32 / 40px, the heights the buttons already use. It
  covers TextField, TextArea, SearchField, NumberField, ComboBox, Select, DateField, TokenField,
  Checkbox, Radio and Switch (the toggles scale their box or track: 14/16/20px, 28×16/36×20/44×24);
  `select`'s `size` prop previously existed but changed nothing.
  
  Inline padding stays at `--rdk-space-control-x` at all three sizes, so the box grows without the
  horizontal rhythm drifting.
- 5bc8702: `@patricktabar/redrick-tokens/density.css` ships three density levels — `compact`, `comfortable`,
  `spacious` — as `data-rdk-density` rules that set `--rdk-scale-space` (28px, 32px and 36px controls).
  The rules are unlayered so a theme preset cannot pin the scale back to 1, and they leave type size and
  radii alone. The layer order in `redrick-react/styles.css` now names `rdk.density` for consumers who
  place it inside a layer of their own.
- bb7d752: Dialogs gain `Dialog.Header`, an opt-in `dividers` panel that runs full-bleed rules under the header
  and over the footer, a `glass` panel fill, and a `shade` on the overlay: `flat`, `blend` (top-to-bottom
  gradient) or `glass` (frosted scrim). The title is sans — `title-lg` no longer inherits the headline
  serif, because a dialog title announces a task rather than setting a scene.
  
  Surfaces become shared behaviour: `data-rdk-surface='glass|glass-thin'`,
  `data-rdk-scrim='flat|blend|glass'` and two gradient washes, backed by a real blur scale
  (`--rdk-blur-sm|md|lg|xl`) plus glass fill, glass highlight, and scrim top/bottom stops.
- ee8e5af: `--rdk-color-bg-field` gives single-line controls a fill one step off the surface they sit on (light
  neutral 2, dark neutral 3), so a text field, select, combo box, date field, number stepper, token field
  and text area read as controls before they are focused. Previously they were white on white with a
  single border. Select and combo-box triggers had also picked up the popover surface by mistake and now
  use the field fill.
- 057359c: Iconography is a system concern now.
  
  - `--rdk-icon-size-sm|md|lg|xl` (12/16/20/24px) join the token set, and a `.rdk-icon` utility maps
    them to a data attribute. Icons are always `currentColor`, so a tone on the parent is the whole API.
  - Every hand-rolled SVG and text glyph inside the families is now a Lucide icon: select and combo-box
    chevrons, search magnifier and clear, tag remove, toast and banner dismiss, date-picker calendar,
    calendar navigation and the menu submenu caret. `⋯` in the example's row actions became
    `MoreHorizontal`.
  - Lucide is an internal implementation detail: slots stay typed as `ReactNode`, so consumers can pass
    their own icon set without fighting ours.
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
- e8e1cbd: **The default theme is red.** `redrick-light` and `redrick-dark` are generated from `#6f6764` (warm grey)
  and `#cc2936` (vermilion) instead of violet-grey and indigo: accent `#c33a3f` light and `#e25858` dark,
  ink `#13100f`, and 5.1:1 on the accent. Nothing consumes the packages yet, so this is a visual change, not
  a migration — but every screenshot, `DESIGN.md` and preset in `apps/` moves with it.
  
  **Surfaces take a cast from the accent.** `synthesizeScale` accepts an optional `SurfaceTint`; the theme
  generator passes the accent hue, leans the whole neutral ramp 35% toward it and adds chroma to the first
  four steps. Redrick's page becomes `#fef3f0` with `#fffbfa` cards; Kanagawa's surfaces come out cool
  blue. Borders lean with the surfaces, because a pink card beside a violet border reads as two greys.
- 0ef6dea: Four background roles instead of two: `--rdk-color-bg-canvas`, `-surface`, `-raised` and `-sunken`,
  resolved per scheme at build time (light 2/1/1/3, dark 1/2/3/1). Dialogs, sheets, popovers, menus,
  toasts, selects and combo boxes move to `-raised`; table headers to `-sunken`; the page is the canvas
  and cards are surfaces. Previously canvas and surface held one value, so hierarchy could only come
  from borders. See ADR 0009.
- a658644: Subtle colour surfaces get their own ink: `--rdk-tone-<x>-on-subtle` (ramp step 10) and
  `--rdk-tone-<x>-border-quiet` (step 7). Tags and banners now use them, so a chip reads as tinted
  rather than as near-black text inside a pale box with a loud border. `tone.text` (step 11) stays the
  role for coloured text on the canvas — links, selected rows, validation messages — where 6:1+ on a
  light background is the point. Contrast on the subtle fill: 4.9–5.4:1 for the new ink, 2.0:1 for the
  quiet border, which is decorative and never marks a control boundary.
- ca802e8: Typography: three orchestrated families and a real text-colour scale.
  
  - **`@patricktabar/redrick-fonts` (new).** Self-hosted variable fonts with their OFL licences: Inter for
    UI, Source Serif 4 for prose, JetBrains Mono for identifiers. Import `inter.css`, `serif.css`,
    `mono.css`; the token stack falls back to system fonts when they are absent.
  - **Headings and display roles are now 600** (`ui` profile), so a page title anchors the hierarchy
    instead of just being large.
  - **Text colour has importance levels and tone accents.** `fg-default` / `fg-muted` / `fg-subtle` cover
    primary, secondary and tertiary text, and `fg-accent`, `fg-success`, `fg-warning`, `fg-danger` carry
    meaning. `TextTone` gains `success` and `warning`.
  - **`Text` accepts `family='sans' | 'serif' | 'mono'`**, so prose, UI copy and identifiers share one
    component. `strong` inside text is 600 rather than 700, and body roles use `text-wrap: pretty` to
    avoid widows.

### Patch Changes

- d8eafe5: Two defects found by composing the families into a real screen (`apps/example`):
  
  - **Dialog backdrop was invisible.** `dialog.css` read `--rdk-color-overlay`, which no token file ever
    emitted, so the overlay computed to `rgba(0,0,0,0)`. There is now a semantic `color.overlay` token
    (40% of `neutral-12`, 60% of `neutral-1` in the dark preset), exposed on the component as the
    documented `--rdk-dialog__overlay` variable.
  - **Single-line controls disagreed on height.** Text field, number field and search field were 32px
    while select, combo box and date field hardcoded 36px. All of them now read the new
    `--rdk-space-control-height` token (32px at the default scale), so a form's controls share one height.
- 2973463: `presets.json` now carries each family's palette seeds (`neutral`, `accent`) beside its defaults, so an
  authoring tool can start from the same values the shipped CSS was generated from. The theme studio
  builds its preset list from the manifest instead of holding its own copy; verified that clicking
  Kanagawa, Forest and Crimson changes the generated accent (`#5971a3` → `#2a873b` → `#be3b62`).
- 384501b: Selected and disabled states read as states instead of tints:
  
  - A `ToggleButtonGroup` is a track (`bg-inset`, 2px inset) with the selected segment on `bg-surface`
    plus the surface elevation, so a segmented control is legible at a glance. Buttons gained
    `--rdk-button-shadow` for that lift.
  - Untoned tags use `tone.neutral.border-quiet`, matching their toned siblings in the same row.
  - Disabled controls render at 65% instead of 50% opacity, which keeps the label above 4.5:1 while the
    mark stays muted.
  - `space.field-gap` is 8px (was 6), the same step as `control-y`.
- c750698: Serif belongs to headings, not body copy. `display-*` and `headline-*` roles now resolve to Source
  Serif 4 while `title-*`, `body-*` and `label-*` stay on Inter and `code` stays on JetBrains Mono, so a
  page title reads as editorial without turning paragraphs into book text. Metrics stay sans: pass
  `family='sans'` with `numeric` on the `Text` component for large tabular values.
