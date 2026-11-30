---
'@patricktabar/redrick-themes': minor
---

`typography` facets now carry all three families (`sans`, `serif`, `mono`) and default to the shipped
trio instead of generic system stacks, so a generated theme no longer silently ships `system-ui`.
The emitter also restates every role token that names a family (`--rdk-font-family-headline-*`,
`-display-*`, `-body-*`, …) inside the theme block: those resolve their `var(--rdk-font-family-serif)`
on `:root`, so setting the family on a subtree changed nothing without this.
