# Redrick roadmap

Redrick is a token-driven, generalist design system for React: React Aria behaviour, plain CSS with
`--rdk-*` custom properties, DTCG tokens built by Style Dictionary, and subpath packages under
`@patricktabar/`.

**Status: 0.2.0-pending.** Everything below is built and green; nothing is on npm yet.

## What ships

| Surface                              | State                                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `@patricktabar/redrick-tokens`       | 12-step OKLCH ramps, semantic + tone layers, 28 preset variants (14 families × light/dark), `themes/index.css`, `presets.json` |
| `@patricktabar/redrick-themes`       | palette synthesis, contrast audit with 3:1 boundary checks, theme emitter                                                      |
| `@patricktabar/redrick-fonts`        | self-hosted variable Inter (UI), Source Serif 4 (display/headline roles), JetBrains Mono (code), OFL licences                  |
| `@patricktabar/redrick-react`        | 94 families as subpaths, compound parts, `data-*` states, documented component variables                                       |
| `@patricktabar/redrick-react-charts` | Recharts wrappers with token palettes and a mandatory table fallback                                                           |
| `@patricktabar/redrick-mcp`          | 14 tools, 4 resource kinds, 2 prompts; reads built artifacts only                                                              |
| `apps/docs`                          | Storybook 10 on Rsbuild; one MDX page per family plus guides                                                                   |
| `apps/theme-studio`                  | theme authoring, contrast audit, CSS + DTCG export, presets from the manifest, "Open in console" handoff                       |
| `apps/example`                       | five-page console + component gallery; the visual canvas, preset switcher, imported-theme preview, RTL-checked                 |

## Non-negotiables

1. Component CSS reads semantic tokens; every visual knob is a `--rdk-*` variable; every state is a `data-*` attribute.
2. React Aria owns behaviour, focus and i18n; Redrick owns the visuals. Wrappers never re-export RAC parts directly.
3. `pnpm check` is the definition of done: typecheck, tests, coverage gate, lint, build, Storybook build, release check.
4. The coverage gate fails when React Aria ships an export no family wraps or allowlists.
5. Contrast is judged per pair: 4.5:1 text, 7:1 default text on canvas, 3:1 for control boundaries and focus rings.
6. No issue tracker: history is `git log`, decisions are `docs/decisions/`, status is this file.

## Done since the last status

- Accessibility: axe over six pages in both schemes, real-Tab sweep, `:focus-within` rings on grouped
  fields, `<html lang>` in both apps, and axe now runs inside the example suite.
- Typography trio (Inter / Source Serif 4 headings / JetBrains Mono), icons via Lucide behind typed
  slots, Avatar family, control-height and dialog-scrim fixes.
- Theme preview loop: the studio hands an unsaved theme to the console through the URL hash.
- The studio, rebuilt as an authoring surface: a product page as the preview (page, breadcrumbs, metrics,
  chart, form, table, dialog, toast), a viewport switch that reflows it at 820px and 400px, the contrast
  audit always on screen with each pair's swatch and threshold, resolved values under every scale
  slider, and the gallery demoted to its own tab.
- Support floor: Chrome/Edge 111, Firefox 113, Safari/iOS 16.4, React 19, Node 20.19 — written in
  `browserslist`, guarded by `test/support-floor.test.ts`, documented on the Support guide. `:has()`
  was removed from avatar, tag and data-table CSS so the floor is what the tokens need and nothing more.
- `tokens.css` now carries the default theme on `:root`, so a consumer who imports the stylesheet and
  nothing else gets `redrick-light` rather than the primitive grey ramp; `data-rdk-theme` selects a
  different theme instead of unlocking the first. Meters and progress bars fill with neutral ink by
  default — an accent-filled gauge reads as a warning when the accent is red.
- The default family is red: `redrick-light`/`redrick-dark` are generated from `#6f6764` (warm grey) and
  `#cc2936` (vermilion) instead of violet-grey and indigo, so the name stops being the only red thing
  in the system. Both schemes pass the audit, including 5.1:1 ink on the accent.
- Four surface levels, both schemes: the first four ramp steps are spaced 0.023–0.027 apart, and
  `SURFACE_LADDER` maps raised / surface / canvas / sunken onto them (light above the page, dark above a
  floor). A card inside a card now needs no border or shadow to read as a third level — the old ladder
  reused one step at each end and faked it.
- Surfaces are tinted by the accent, in every family: `synthesizeScale` takes an optional `SurfaceTint`,
  leans the whole ramp toward the accent hue (35%) and adds chroma to the first steps, so a card in a red
  theme is a bed of pale red and kanagawa's are cool blue. Borders follow, or the page splits into two
  greys.
- Charts follow the theme: the eight categorical series rotate off the family's accent hue (chroma has a
  floor so a grey accent does not draw grey lines), the grid/axis/label chrome is restated from the
  neutral ramp, and every series is checked at 3:1 against the canvas it sits on. Previously every
  preset drew the same indigo set.
- `DataTable` no longer hangs the tab: TanStack's row model was rebuilt on every render because `state`
  and `items` arrived as fresh objects each time, so the collection notified React and the table
  re-rendered itself forever — starting on the first pointer press. Memoised, and covered by an e2e
  spec that fails with the old code.
- `Atelier`: a warm paper-and-terracotta family (neutral `#887052`, accent `#c25e3e`, olive success),
  generated by `tools/presets.ts` like every other preset. It ships as a preset, not as the default —
  promoting it means changing what every consumer gets without asking, which is its own decision.
- Themes generated by `@patricktabar/redrick-themes` now restate the surface ladder, the tooltip pair
  and the tone inks: a token declared as `var(--rdk-color-neutral-3)` resolves on `:root`, so a dark
  section kept a light table header until it did.
- Storybook toolbar preset picker over all 26 variants.
- MCP at 10 tools / 4 resources / 2 prompts, with a snippet fixture corpus.
- Charts follow document direction under RTL; guides for charts and RTL.
- Theme studio radius, density and type-scale controls had no effect: a theme scoped to a subtree must
  restate the tokens derived from those scales, which the emitter now does.
- Refinement pass: four-role surface ladder (ADR 0009), on-subtle ink and quiet borders for tinted
  surfaces (ADR 0010), one inline padding and one height per control, and a `sm/md/lg` size axis across
  every form family and the toggles.
- Visual review of nine families (dialog, menu, table, forms, tags, feedback, navigation, buttons) with
  fixes: sans UI titles, dialog header/footer dividers and close button, shared glass/scrim surfaces,
  menu slot parameters, a data-table package, form size parity, tonal toasts with a fold counter,
  disclosure hover, breadcrumb separators, and a caret for the navigation tree.
- Component parity: `docs/analysis/component-parity.md` compares the reviewed families with Radix,
  React Aria, MUI, Ant Design, Carbon, shadcn and three product patterns, with a status per feature and
  a ranked gap list; every family page now ends with "Not yet".
- Motion contract (keyframes, loop durations, reduced-motion), a Spinner family with mono and duo tones,
  a pending button whose spinner replaces label and icons, and theme-aware gradients for surfaces and
  type. Toast actions with undo, a 5s default timeout and an optional close button.
- MCP at 14 tools: section-level `search_docs`, `list_guides` / `get_guide`, `get_parity`,
  `get_family` returning the not-yet list, and `check_snippet` catching undefined `--rdk-*` names.


## Requested backlog — 2026-12-02

A cross-system list (Spectrum, Chakra v3, Atlassian, shadcn/Airbnb, Material 3, Apple, Dell, Wanda, Vira,
HeroPatterns) mapped against what already ships. Status: **have** (exists, maybe under another name),
**partial** (the behaviour exists but not the surface), **new**.

### Already here, under another name

| Requested | Ours | Note |
| --- | --- | --- |
| ToggleButton / ToggleButtonGroup | `toggle-button` (both) | nothing to add |
| Kbd | `keyboard` | same component, different name |
| Meter | `meter` | same |
| Expander | `disclosure` | same idea, +densities and `filled` |
| ActionMenu | `menu` (`Menu.Trigger` + `Menu.Button`) | a menu opened by a button *is* an action menu |
| Toolbar / ActionBar | `toolbar` | **decided:** Toolbar gains a floating (selection-driven) mode; no ActionBar family |
| VisuallyHidden | React Aria re-export, allowlisted | see decisions |
| Surface | surface ladder (ADR 0009) as tokens | **decided:** tokens only, no component |
| Highlight / Mark | — | **decided:** variants of Typography, documented in that page |

### New, grouped by how they are built

**Wave A — type and text utilities.** Cheap, and every one of them makes existing pages better.

| Item | Source | Why it lands first |
| --- | --- | --- |
| Blockquote | Chakra | typography variant + citation slot |
| CodeBlock | Chakra | the only one needing real work: language set, copy, line numbers |
| Mark | Chakra | **shipped** — `Typography.Mark`, five tones |
| Highlight | Chakra | **shipped** — `Typography.Highlight`, literal string or RegExp |
| Footnote | Dell | superscript reference + a list at the end |
| Formats (byte, number, currency, date, relative) | Chakra | a `@patricktabar/redrick-format` package: table cells and charts already hand-roll these |

**Wave B — inputs.** Each is a field with rules, so they follow the existing ladder.

| Item | Source | Note |
| --- | --- | --- |
| PinInput | Chakra | OTP: six cells, paste, one tab stop |
| TagsInput | Chakra | `tag-group` inside a field; the reverse of our tag list |
| SegmentedControl | Chakra | **shipped** — own family on `ToggleButtonGroup`; `useSlidingIndicator` extracted and shared with Tabs |
| Rating | Chakra | stars, half steps, keyboard |
| ScrollFields | Material 3 | scroll wheels for pickers; the only one with a11y questions |
| Timer | shadcn | countdown display; the toast countdown is already the pattern |

**Wave C — status and feedback.**

| Item | Source | Note |
| --- | --- | --- |
| Status | Chakra | dot + label, tones; small but used everywhere |
| IllustratedMessage → InfoState | Spectrum | illustration + title + body + actions, tones (empty / error / success) |
| MetricsCard | Dell | KPI card with delta and sparkline; sits on charts |
| Footnote | Dell | see Wave A |

**Wave D — page structure.** The console already proves we need these.

| Item | Source | Note |
| --- | --- | --- |
| Page / PageHeader | Atlassian | title, breadcrumb slot, actions, sticky behaviour |
| Layout / SplitView | Atlassian + Apple | resizable panes with a keyboard handle |
| Tile | Atlassian | the dense card row |
| Masonry | Wanda | CSS columns + measured heights |
| Carousel | Chakra | drag, snap, keyboard, `aria-roledescription` |

**Wave E — content and media.**

| Item | Source | Note |
| --- | --- | --- |
| Comment | Atlassian | thread + composer; needs Timeline to look right |
| Timeline | Chakra | vertical events, current step, icons |
| Marquee | Chakra | paused on hover/focus, reduced-motion off |
| VideoPlayer | shadcn | native controls first, our chrome second |
| CreditCard | shadcn | a visual, not a payment form |
| QRCode | Chakra | needs a dependency decision |
| Clipboard | Chakra | copy button + state; `Button` + `IconCopy` today |

**Wave F — actions and overlays.**

| Item | Source | Note |
| --- | --- | --- |
| ActionButton | Spectrum | icon-only quiet button with a required label |
| ActionButtonGroup | Spectrum | row of ActionButtons, one selection |
| ContextualHelp | Spectrum | help affordance + popover, the pattern every settings page needs |
| SplitButton | Wanda | **shipped** — `SplitButton`, two controls one silhouette |
| FloatingPanel | Chakra | draggable/resizable panel; possibly an app-level factory |
| DescriptionList | Spectrum / Chakra DataList | label/value pairs; parts `Term` / `Details`, three layouts |

**Wave G — data and decoration.**

| Item | Source | Note |
| --- | --- | --- |
| ActivityRing | Apple | **shipped** — `ActivityRing` in `redrick-react-charts`; `concentric` and `donut` |
| Patterns / textures | HeroPatterns | **shipped** — `Pattern`, five variants as gradients on `--rdk-pattern-ink` |


### Decisions taken (2026-12-02)

1. **Surface stays tokens.** The ladder in ADR 0009 is the API; a component would only rename a class.
2. **ActionBar is a Toolbar mode.** `Toolbar` gains `floating` and selection wiring; one component, two behaviours.
3. **Mark and Highlight are Typography variants**, documented on that page rather than as families.
4. **`DescriptionList`** (parts `Term` / `Details`) is the name for label + value pairs.
5. **`SegmentedControl` is its own family**, composed on `ToggleButtonGroup` with the measured indicator.
6. **VisuallyHidden stays an allowlisted React Aria export**, documented under Typography; no package.


### Decisions taken (2026-12-03)

7. **`shape` is a mode, and it propagates to controls only.** `Toolbar floating` takes `rounded` (default,
   `radius-lg`) or `pill`; inside a pill bar the controls take the same curve through their own radius token.
   Applies to `SegmentedControl` (already), `ToggleButtonGroup`, `SplitButton`, `SearchField`; never to data
   (`TagsInput` chips), grids (`Calendar`) or content (`Tabs` panels).
8. **`surface` is a mode, and glass is for what floats over content.** `solid` (default) or `glass` using the
   existing glass tokens over `blur-surface` (8px), always with an `@supports` fallback. Applies to
   `Toolbar floating`, `Popover`, `Menu.Popover`, `Sheet`, `FloatingPanel`, `Dialog`; never to `Tooltip`
   (contrast), `Toast` (legibility), listboxes, or cards.
   Written down in `stories/guides/shape-and-surface.mdx` before the second implementation.

### Sizing

A ≈ 1 session. B ≈ 3. C ≈ 2. D ≈ 4. E ≈ 4. F ≈ 3. G ≈ 2, charts and formats aside. The order above is
narrow-to-wide on purpose: text utilities and inputs are used by the pages that later prove the layout
family.

## Known gaps

- Parity gaps ranked in `docs/analysis/component-parity.md`: vertical tabs and tab overflow, breadcrumb collapse, tree multi-select
  and checkboxes, menu loading/links/empty, toast promise and pause-on-hover, field loading and
  password reveal, tag avatar and overflow, skeleton circle, dialog sizes, accordion group, and the
  data-table phases 2–3.


## Next

1. **Publish 0.2.0.** Nine packages in one lockstep release, from 31 pending changesets; needs an npm token and `pnpm version-packages && pnpm release`.
2. **Nothing queued** beyond the release itself: the two jsdom-hostile families, density and the
   chart depth items were closed in the same pass.

## Not doing yet

- A Figma library or any design-tool round trip.
- Component-level code generation for consumers (the MCP server answers questions instead).
- Additional icon sets: Lucide is the internal default, slots accept anything.

## Decisions

Recorded in `docs/decisions/0001…0007`: React Aria for all behaviour, CSS variables as the contract,
subpath packages with lockstep releases, charts as React-named and token-coloured, docs as part of done,
two families verified only in Storybook, and control borders at 3:1.

## Requested backlog — 2026-12-03 (AI surfaces, editor, persona, agent docs)

Full analysis in `docs/ai-surfaces.md`. The shape of it, by wave:

| Wave | Contents | Status |
| --- | --- | --- |
| **H** — the thread | **shipped** — `badge`, `bubble`, `message`, `message-scroller`, `attachment`, `prompt-input`, plus `Guides/AI chat` | done 2026-12-03 |
| **I** — the work | **shipped** — `trace` (steps/plan/reasoning), `marker` (+ checkpoint pattern), `artifact`, `commit` | done 2026-12-03 |
| **J** — the extras | **shipped** — `agent`, `audio-player`, `speech-input`, plus the stack-trace and context patterns | done 2026-12-03 |
| **K** — the board | **shipped** — `CanvasNode` + `Guides/Canvas`; React Flow documented as the engine | done 2026-12-03 |

Three side requests, independent of the waves:

| Item | Shape |
| --- | --- |
| `CodeEditor` | **shipped** — CodeMirror 6 bound directly, themed from tokens, language opt-in |
| `Persona` | **shipped** — composes `Avatar`; sizes xs→xl, `horizontal`/`vertical`, presence |
| `AGENTS.md` + `DESIGN.md` | generated (registry + tokens), shipped by npm package and MCP resource |

### Pending decisions

| # | Question | Recommendation |
| --- | --- | --- |
| D1 | CodeMirror directly, or `@uiw/react-codemirror` | **decided 2026-12-03** — directly |
| D2 | `Persona` family, or text slots on `Avatar` | **decided 2026-12-03** — `Persona` composes `Avatar`; `xs` and `presence` go on `Avatar` |
| D3 | Ship the two agent documents | **decided 2026-12-03** — generated, three channels (npm `init`, MCP resource, repo root) |
| D4 | Canvas: own board, or `CanvasNode` + React Flow | **decided 2026-12-03** — `CanvasNode`, React Flow documented as the engine |
| D5 | `trace` as one family, or four | **decided 2026-12-03** — one family, parts steps / plan / reasoning |

**Gap found while building `Persona`:** there is no `badge` family. `Status` is a dot and a word, `Tag` is
removable — neither is the small non-interactive pill that every AI surface uses for a model name, a tool
count or a file status. It joins wave H.

### Decisions taken (2026-12-03, AI surfaces)

9. **One size ladder, many entry points.** The tokens carry `2xs 24 · xs 28 · sm 32 · md 40 · lg 48 · xl 56`;
   `--rdk-scale-space` (0.875 / 1 / 1.125) still multiplies every one of them, so the effective range is
   eighteen heights, not six. Each family declares which subset it supports — `ControlSize` stays
   `sm | md | lg`, `Avatar` gains `xs`, `MetricsCard` joins the ladder. Migration is additive: a family
   adopts the new steps when a real screen asks for them, never in a sweep, because a 39-family sweep costs
   25–40 hours and buys an enumerator almost nobody chooses from. `ActionButton`'s hand-written 26px and
   38px were the ladder leaking; it returns to 24 / 32 / 40.
10. **CodeMirror 6 bound directly**, not through `@uiw/react-codemirror`: the binding is ~120 lines, and a
    wrapper we cannot patch between us and a version we do not control is a liability with no upside.
11. **`Persona` is composition.** `Avatar` owns the picture, the initials and the presence dot (a state of
    the person, not of the row); `Persona` owns the row — name, description, meta, trailing, truncation and
    `horizontal | vertical`.
12. **`DESIGN.md` and `AGENTS.md` are build artifacts.** `DESIGN.md` is emitted by Style Dictionary in the
    getdesign schema (YAML front matter: `colors`, `typography`, `rounded`, `spacing`, `components` with
    `{colors.x}` references); `AGENTS.md` is generated from `registry.ts` plus a hand-written prose
    template. Both ship through npm (`@patricktabar/redrick-agents` with a `redrick-agents init` bin), as
    MCP resources, and committed at the repository root.
13. **The board is not ours: `CanvasNode` plus React Flow.** Redrick ships the node (tone, handles,
    header, selected state) and documents React Flow as the engine for the board. Building pan, zoom, edge
    routing and connection semantics would be a second product, not a family.
14. **`trace` is one family.** `Trace` and `TraceItem` carry steps, plan and reasoning through tone and a
    status, rather than four families that differ only in which slot is filled.
