# ADR 0003: One family per subpath, five packages, one version

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

A design system either publishes one monolith — every consumer pays for what they do not use — or 47 packages,
which is 47 installs to keep in step.

Charts forced the naming question early: a package called `redrick-charts` leaves no namespace for a future
Vue or Svelte renderer.

## Decision

Published packages: `redrick-tokens`, `redrick-themes`, `redrick-react` (families as subpaths such as
`@patricktabar/redrick-react/button`, plus `/styles.css` per family), `redrick-react-charts`, `redrick-mcp`.
The React prefix is deliberate: `redrick-vue-charts` is a coherent future sibling. Changesets runs a **fixed**
group over all five, so one version and one changelog cover a release.

## Consequences

- Consumers import exactly the families they use; the export map is generated from the component folders.
- Lockstep means a chart release bumps `redrick-react` too — the alternative is a compatibility matrix we would
  have to test in every combination.
- `redrick-react` must be built before a consumer or Storybook sees a change: `pnpm build` runs `tsc`, copies
  each family stylesheet into `dist`, and rewrites the export map.
- `pnpm check:release` guards the packaging contract (`files`, `types` conditions, `workspace:^`, built `dist`),
  because tests cannot see a missing `types` condition.
