# ADR 0002: The stylesheet is the theming API

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

StyleX, Tailwind and CSS-in-JS all make a component's styling an implementation detail of the build. A consumer
can then only theme what the library anticipated, and the rules live in JavaScript that their designers cannot
read.

The brief for Redrick was the opposite: a design system the consumer can expand.

## Decision

Plain CSS with three token tiers — primitive ramp, semantic alias, component variable — and state published as
`data-*` attributes (`data-selected`, `data-invalid`, `data-placement`). Component CSS reads semantic tokens
only; every component variable defaults to a semantic token and is documented as API.

## Consequences

- Any rule can be overridden by a consumer with one selector, no build plugin and no specificity war.
- Tokens are generated artifacts (Style Dictionary from DTCG JSON), so themes are data, not code.
- We give up atom-level composition and the tree-shaking a utility framework provides; the CSS ships per
  family (`/button/styles.css`) instead.
- jsdom cannot verify computed custom properties, so visual truth lives in Storybook, in both schemes.
