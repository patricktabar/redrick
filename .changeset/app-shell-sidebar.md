---
'@patricktabar/redrick-react': minor
---

An AppShell and a collapsible Sidebar.

`AppShell` (`Root`, `Header`, `Content`) and `Sidebar` (`Root`, `Section`, `Item`, `Group`, `Footer`), at
`@patricktabar/redrick-react/app-shell` and `@patricktabar/redrick-react/sidebar`.

The shell is a grid — a column for navigation, a row for the header, everything else for the page — and a
container: `container-type: inline-size` plus one `@container` block decide the narrow layout from the
shell's own width, so the same frame behaves the same full bleed and inside a 560px pane. There is no media
query and no viewport assumption anywhere in the family.

The sidebar collapses to a 60px rail of icons (`defaultCollapsed` or controlled `collapsed` /
`onCollapsedChange`; the app owns and persists the choice). Every destination stays one click away: the label
is visually hidden, never removed, so it is still the link's accessible name, and a single tooltip element
moves between rows to carry the word the icon lost. The toggle lives in the rail's footer so it cannot move
when the width changes; it is a button with `aria-expanded` and a name that follows the state ("Collapse
navigation" / "Expand navigation"). The rail is a `<nav>` with a label.

A nested `Group` cannot expand inline in a rail, so it opens its items in a popover to the side. Below the
container breakpoint the whole sidebar becomes a `Sheet` with a labelled trigger.

Elevation is a surface, not a shadow: `tone='sunken' | 'raised' | 'plain'`, defaulting to `sunken` in light
and `raised` in dark because the ramp inverts. `tone='glass'` exists but is gated behind three conditions
enforced in CSS: a container at least 1024px wide, a 70% surface veil under the blur, and something other
than scrolling content behind it — the app owns the third, the stylesheet owns the first two and falls back
to `sunken` when they fail. No `--sidebar-*` token prefix: the family reuses the semantic surface scale.

Eleven unit tests (landmarks, controlled and uncontrolled collapse, the renaming toggle, rail names,
group flyout, sheet fallback, breakpoint parity between the constant and the stylesheet), and measurements
from a real browser for both widths and both schemes.
