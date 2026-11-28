# 0008 — Density is a spacing scale, exposed as `data-rdk-density`

- **Status:** accepted — reverses the earlier deferral (D30 in the v2 plan)
- **Date:** 2026-11-28

## Context

The token layer already computes every gap from `--rdk-scale-space`, and the control height is a
derived token (`space.800`), so a density setting costs one rule per level rather than per component.
The earlier deferral treated density as a feature nobody had asked for; it is in fact the cheapest
product differentiator left, because consumers with data-dense screens (tables, admin consoles) either
get it from the system or hand-roll overrides that break the contract.

## Decision

`data-rdk-density="compact | comfortable | spacious"` on `<html>` (or any subtree) sets
`--rdk-scale-space` to `0.875 | 1 | 1.125`, emitted once in `@patricktabar/redrick-tokens/density.css`
as three attribute blocks. Nothing else changes: type size, radii and the type scale stay fixed.

- **compact** → 28px controls
- **comfortable** → 32px controls (default; the attribute is optional)
- **spacious** → 36px controls

## Why spacing only, not type

Scaling the type with density makes text unreadable exactly where density is wanted most, and it
breaks the pairwise contrast work: a 13px label at 4.6:1 passes, the same label at 12px on the same
surface is harder to read regardless of the ratio. Density is about how much room content gets, not
how legible it is.

## Rejected alternatives

- **A `density` prop on every component.** Cross-cutting props leak into every wrapper's API, and
  components nested in a dense container would need to be told again. An inherited attribute is read
  by CSS with no prop plumbing.
- **A theme variant per density** (24 themes × 3 = 72). Doubles the emitted CSS, and density is
  orthogonal to colour: a user in a dense console still wants all 24 presets.
- **Scaling radius and font too**, as some systems do. Rejected for the reason above; it also makes
  preset screenshots incomparable.

## Consequences

- Consumers load one more stylesheet (`density.css`), or copy three rules.
- The example console has a density switcher; the Storybook toolbar has a density control, so every
  documented component is reviewable at all three levels.
- `data-rdk-density` joins `data-rdk-theme` and `data-rdk-scheme` as part of the public contract:
  renaming it is a breaking change.
