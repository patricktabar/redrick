# Redrick theme studio

Authors a Redrick theme: pick a neutral and an accent, tune density, radius and type scale, and see
the result applied to real components. It runs the **shipped** generator
(`@patricktabar/redrick-themes`), so a theme that looks right here is one the packages accept — there
is no second implementation to drift.

```bash
pnpm studio          # from the repo root, dev server
```

## What it does

- **Screens** — the live evaluation surface: the shared operational-dashboard and search/results
  composition archetypes rendered with the current theme, density and scheme, with ready, loading,
  empty and error states. They are imported from `@patricktabar/redrick-compositions`, the same
  components the docs stories and pattern pages use, so there is no second mock to drift.
- **Palette** — neutral, accent and the three status seeds. Every ramp is synthesised in OKLCH from a
  single seed, then clamped to gamut.
- **Facets** — scheme (light/dark), density, radius scale, type scale. These map 1:1 onto
  `ThemeFacets`, the schema the generator validates.
- **Audit** — the generator's own contrast pairs, with ratios. Export is disabled while a pair fails
  AA, which is the point: the studio is a gate, not a swatch toy.
- **Output** — the CSS block, the resolved token map, and a download of the stylesheet.

## Embedding

`ThemeStudio` is exported from the package root and rendered by the `Tools/Theme studio` story in the
docs app, so the authoring surface and its documentation are the same component.

## Files

| File              | Role                                                                     |
| ----------------- | ------------------------------------------------------------------------ |
| `src/theme.ts`    | state, presets, `toFacets`, `buildTheme` — pure, unit-tested             |
| `src/studio.tsx`  | the UI: controls, preview, token table, CSS output                       |
| `src/screens.tsx` | the Screens tab: screen and state pickers around the shared compositions |
| `src/studio.css`  | studio chrome, written in Redrick tokens                                 |

The preview canvas is a `[data-rdk-theme='studio']` region with the generated stylesheet injected
above it, so the generated tokens apply to real components without touching the studio's own chrome.
The composition screens sit in a fixed-height frame inside that canvas, so their own scroll containers
and sticky headers work while the studio chrome keeps its own density.
