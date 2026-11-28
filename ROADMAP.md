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
| `@patricktabar/redrick-mcp`          | 7 tools, 3 resources; reads built artifacts only                                                                               |
| `apps/docs`                          | Storybook 10 on Rsbuild; one MDX page per family plus guides                                                                   |
| `apps/theme-studio`                  | theme authoring, contrast audit, CSS + DTCG export, presets from the published manifest                                        |
| `apps/example`                       | five-page console + component gallery; the visual canvas, with a theme switcher                                                |

## Non-negotiables

1. Component CSS reads semantic tokens; every visual knob is a `--rdk-*` variable; every state is a `data-*` attribute.
2. React Aria owns behaviour, focus and i18n; Redrick owns the visuals. Wrappers never re-export RAC parts directly.
3. `pnpm check` is the definition of done: typecheck, tests, coverage gate, lint, build, Storybook build, release check.
4. The coverage gate fails when React Aria ships an export no family wraps or allowlists.
5. Contrast is judged per pair: 4.5:1 text, 7:1 default text on canvas, 3:1 for control boundaries and focus rings.
6. No issue tracker: history is `git log`, decisions are `docs/decisions/`, status is this file.

## Next

1. **Publish 0.2.0.** Six packages in one lockstep release; needs an npm token and `pnpm version-packages && pnpm release`.
2. **Accessibility sweep.** Keyboard path per family, axe pass on the docs, reduced-motion audit, focus-visible review across both schemes.
3. **Theme preview loop.** The studio exports CSS; the console switches presets. Joining them (drop an export into the console without a rebuild) closes the authoring loop.
4. **Chart depth.** More chart types and a documented data-viz colour contract; the palette tokens exist.
5. **Story coverage of presets.** A Storybook toolbar preset picker reading `presets.json`, so docs are never viewed in one theme.

## Not doing yet

- Density profiles (`data-rdk-density`) — `--rdk-scale-*` already supports the mechanics.
- RTL/i18n review beyond logical properties and RAC's own locale handling.
- A Figma library or any design-tool round trip.
- Component-level code generation for consumers (the MCP server answers questions instead).
- Additional icon sets: Lucide is the internal default, slots accept anything.

## Decisions

Recorded in `docs/decisions/0001…0007`: React Aria for all behaviour, CSS variables as the contract,
subpath packages with lockstep releases, charts as React-named and token-coloured, docs as part of done,
two families verified only in Storybook, and control borders at 3:1.
