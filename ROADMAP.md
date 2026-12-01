# Redrick roadmap

Redrick is a token-driven, generalist design system for React: React Aria behaviour, plain CSS with
`--rdk-*` custom properties, DTCG tokens built by Style Dictionary, and subpath packages under
`@patricktabar/`.

**Status: 0.2.0-pending.** Everything below is built and green; nothing is on npm yet.

## What ships

| Surface                              | State                                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `@patricktabar/redrick-tokens`       | 12-step OKLCH ramps, semantic + tone layers, 24 preset variants (12 families × light/dark), `themes/index.css`, `presets.json` |
| `@patricktabar/redrick-themes`       | palette synthesis, contrast audit with 3:1 boundary checks, theme emitter                                                      |
| `@patricktabar/redrick-fonts`        | self-hosted variable Inter (UI), Source Serif 4 (display/headline roles), JetBrains Mono (code), OFL licences                  |
| `@patricktabar/redrick-react`        | 48 families as subpaths, compound parts, `data-*` states, documented component variables                                       |
| `@patricktabar/redrick-react-charts` | Recharts wrappers with token palettes and a mandatory table fallback                                                           |
| `@patricktabar/redrick-mcp`          | 10 tools, 4 resource kinds, 2 prompts; reads built artifacts only                                                              |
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
- Storybook toolbar preset picker over all 24 variants.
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

## Known gaps

- Parity gaps ranked in `docs/analysis/component-parity.md`: field character count, vertical tabs and tab overflow, breadcrumb collapse, tree multi-select
  and checkboxes, menu loading/links/empty, toast promise and pause-on-hover, field loading and
  password reveal, tag avatar and overflow, skeleton circle, dialog sizes, accordion group, and the
  data-table phases 2–3.

- Light `raised` and dark `sunken` reuse neighbouring steps (shadow and border carry the distinction);
  closing that needs one extra step at each end of the ramp.

## Next

1. **Publish 0.2.0.** Six packages in one lockstep release; needs an npm token and `pnpm version-packages && pnpm release`.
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
