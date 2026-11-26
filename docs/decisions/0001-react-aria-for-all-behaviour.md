# ADR 0001: React Aria owns behaviour, Redrick owns pixels

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

A generalist design system must be usable by consumers who already run a different visual language. Every
widget we hand-roll is a second implementation of keyboard handling, focus management, typeahead and screen
reader announcements — and the one that goes stale first.

Radix Primitives was the obvious alternative. It is excellent for the components it covers, but it does not
ship date pickers, data tables with column resizing, trees, or colour pickers, so those families would either
be missing or built by hand.

## Decision

Every interactive family wraps `react-aria-components` (pinned 1.22.1) and mirrors its part graph:
`Select.Root/Trigger/Value/Popover/List/Item`, `Table.Root/Header/Column/Body/Row/Cell`. We never re-export RAC
directly; a wrapper owns the class names, the `data-*` styling contract and the token variables.

## Consequences

- Behaviour upgrades arrive by bumping one dependency instead of auditing 47 components.
- Our API surface is constrained by RAC's, including its surprises: no `PopoverTrigger`, no `Sheet`, and a
  mixed `className` signature per part. Those are documented per family in Storybook and recorded in the
  authoring skill rather than papered over.
- Families RAC does not cover (`Banner`, `Skeleton`, `ScrollArea`) are ours to test; `Sheet` is composed from
  `Modal` + `Dialog` instead of inventing an overlay.
