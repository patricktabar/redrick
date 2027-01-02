---
title: Packages and the repository
---

# Packages and the repository

Nine packages, released in lockstep. This page is the map: what each one owns, what depends on what,
where the source lives, and which gate stops a bad release.

## The nine packages

| Package | Owns | Depends on |
| --- | --- | --- |
| `@patricktabar/redrick-tokens` | the DTCG source, compiled by Style Dictionary into CSS custom properties, JS objects and the JSON schema design tools read | — |
| `@patricktabar/redrick-themes` | the shipped palettes — 12-step OKLCH scales, the light and dark variants, the preset manifest | tokens |
| `@patricktabar/redrick-fonts` | the serif/sans/mono trio as `@font-face` CSS plus the files, self-hosted | — |
| `@patricktabar/redrick-formats` | `Intl` wrapped once: numbers, currency, dates, bytes, durations | — |
| `@patricktabar/redrick-react` | the component families — React Aria for behaviour, plain CSS for surface, tokens for colour | tokens |
| `@patricktabar/redrick-data-table` | the table: TanStack for the model, React Aria for the semantics, Redrick for the look | react, tokens |
| `@patricktabar/redrick-react-charts` | Recharts wrappers, coloured only through chart tokens, each with a table fallback | tokens |
| `@patricktabar/redrick-agents` | the two documents an agent needs: `AGENTS.md` and `DESIGN.md` | — |
| `@patricktabar/redrick-mcp` | the Model Context Protocol server over stdio — families, tokens, presets, theme generation | tokens, themes, react |

The order above is the dependency order: tokens before themes, react before data-table. Everything else
deliberately depends on nothing, so an app can take `formats` alone.

## What lives where

```
packages/           the nine published packages, one directory each
apps/docs           Storybook: this site, its stories and its guides
apps/theme-studio   the theme editor — a real consumer of the packages, not a mock
apps/example        a minimal app used by the consumer check and the e2e specs
e2e                 Playwright specs, run against a static build of apps/docs
tools               the gates: size budget, coverage, release, dist tags, theme audit
docs/decisions      the decision records — why the system is shaped this way
docs/analysis       measurements taken before a change, not after
```

## The conventions that hold everywhere

- **Tokens are the only source of colour.** A component CSS file may not carry a hex value; it reads
  `var(--rdk-…)`. The one exception is a devtools surface that renders before any stylesheet loads.
- **State is data, not class names.** `data-hovered`, `data-selected`, `data-focus-visible` — the
  attributes React Aria already sets. A `className` prop is not the styling API.
- **Behaviour belongs to React Aria.** Focus management, keyboard, ARIA and portals come from
  `react-aria-components`; a family that re-implements them is a bug.
- **Every family is a subpath.** `@patricktabar/redrick-react/button` imports that family and nothing
  else, so a page pays for what it renders.
- **RTL and density are attributes,** not separate builds: `dir` and `data-rdk-density`.

## The gates

`pnpm check` is the one command, and it is the whole contract:

| Step | What it proves |
| --- | --- |
| `turbo run typecheck test` | every package compiles and its unit tests pass |
| `tools/coverage.ts` | every React Aria export is either styled or explicitly allowlisted |
| `pnpm lint` | ESLint over source, tests and tooling |
| `pnpm build` | every package builds its `dist` |
| `tools/theme-pairs.mjs` | every shipped theme meets its contrast pairs |
| `pnpm docs:build` + `test:docs` | the site builds and its smoke specs pass |
| `tools/release-check.mjs` + `tools/release.mjs verify` | the tarballs are complete and republishable |
| `tools/size-budget.mjs` | no package grew past its gzipped budget |
| `tools/consumer-check.mjs` | a fresh app can install, typecheck and bundle against the packages |
| `pnpm test:e2e` | the built site behaves in a browser |

Two more run outside `check`: `visual-baselines.yml` refreshes the screenshot suite, and `release.yml`
publishes after a human dispatches it.

## Cutting a release

1. `pnpm release:status` — what is pending, and whether the cohort is in lockstep.
2. `pnpm release:version` — consumes the changesets and bumps all nine together.
3. Fix the changelog entry by hand if the generated text describes an earlier draft. It will.
4. `pnpm check`, then `pnpm release:verify` — nine tarballs, the same bytes `publish` would send.
5. Open the release PR. After it merges:
   `gh workflow run release.yml --ref main -f dist-tag=latest -f confirm=publish`.

## Adding a family

Read [Composition](/docs/guides/composition) and [Parity](/docs/guides/parity) first: the
second one is what stops a family being added twice under two names. Then follow the checklist in
`packages/redrick-react/src/components/README.md` — the family, its CSS, its story, its MDX page, its
coverage entry and its size budget.
