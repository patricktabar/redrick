# ADR 0006: Tree and NavigationTree are verified in Storybook, not jsdom

- **Status:** Accepted, with a known gap
- **Date:** 2026-11-26

## Context

`Tree` and `NavigationTree` mount React Aria's shadow-DOM-aware focus utilities, which hand a shadow-tree
descriptor to `document.createTreeWalker`, `MutationObserver.observe` and `style.setProperty`. jsdom rejects each
one, and the failure cascades: patching one global uncovers the next.

Patching three browser APIs to make a test pass would hide the fact that the harness cannot see this component.

## Decision

Both families ship implemented and documented, with their wrapper contract (parts, slots, tokens) in place, but
they are excluded from the `tested` count (45/47). Their behaviour is verified in Storybook. A jsdom shim was
attempted and removed rather than kept as a fragile workaround.

## Consequences

- Coverage honestly reports 45/47 instead of claiming a green suite that never ran the interaction.
- If either family regresses, the gate will not catch it — the mitigation is the Storybook story and the fact
  that all behaviour is RAC's, not ours.
- Revisit if a DOM implementation with real layout (happy-dom, or Playwright component tests) enters the stack.

## Update (2026-11-28)

The revisit condition was met: Playwright is in the gate. `e2e/tree.spec.ts` drives both families in a
real browser — arrow-key expand/collapse, roving tabindex (one tabbable row), and Enter following a
navigation link. The families stay out of the _jsdom_ `tested` count, which is still the honest number
for vitest, but they are no longer unverified: a regression in either fails `pnpm check`.
