---
'@patricktabar/redrick-react': minor
---

`Sidebar` takes a `labels` prop. The rail's chrome spoke English regardless of the product: `Open navigation`,
`Close navigation`, `Collapse navigation`, `Expand navigation` were literals in `sidebar.tsx`, so an Italian UI
showed "Collapse navigation" on screen and announced it. `labels={{ open, close, collapse, expand }}` names every
one of them; the defaults stay English, so adoption changes nothing until a product asks.

`AppShell` actually goes narrow. The container query asked `.rdk-app-shell` to change its own
`grid-template-areas`, and a container query never matches the container element — the declaration was dropped
and the frame looked right only because the empty `auto` column collapsed to zero. The header and the content now
span `1 / -1` at the narrow width, which is a rule the query can apply because they are descendants. An e2e spec
measures the frame instead of reading the stylesheet.
