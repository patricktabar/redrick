---
'@patricktabar/redrick-react': minor
---

NavTabs: a server-safe navigation module in its own subpath.

`@patricktabar/redrick-react/tabs-nav` exports `NavTabs.Root` and `NavTabs.Link`: a `<nav>` of real
`<a href>` links for route switches, with no `role="tab"`, no `aria-controls` and no panel. The current
link carries `aria-current="page"`, and the active underline is painted from that attribute in the shared
`rdk-tabs__*` stylesheet, so the module has no `'use client'`, no hooks and no state — a Server Component
can render it without promoting the page. It shares the `Tabs` bar geometry (horizon, gap, padding, sizes)
through CSS rather than importing the client component. No overflow `moreLabel` in this cut.
