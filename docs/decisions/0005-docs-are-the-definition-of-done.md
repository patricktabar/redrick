# ADR 0005: A family is not done until Storybook documents it

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

A design system is consumed through its documentation. Without it, consumers guess part names, copy styles and
file bugs against behaviour the library already handles.

Guessing at API shape is the most common integration failure we can prevent cheaply.

## Decision

Each family ships `<family>.stories.tsx` and `<family>.mdx` with eleven sections (Purpose, Anatomy, Usage,
Emphasis & tone, Sizes, States, Tokens, Accessibility, three real composition recipes, Do/Don't, Related), and
a family only counts as `tested` in the registry when both exist. Foundation pages are generated from the built
tokens (`pnpm docs:tokens`) so a token rename cannot leave the tables stale.

## Consequences

- 202 Storybook entries today: 47 families with docs, 138 stories, 17 foundation and guide pages.
- Prose has to be maintained: a stale recipe is worse than no recipe.
- Docs builds are a gate (`pnpm docs:build`), so a broken MDX page fails the same way a failing test does.
