---
'@patricktabar/redrick-mcp': minor
---

`plan_page` now answers "can I build this today?" per slot: each section carries the family that fills it and
that family's status, `blocked` names the slots that cannot be built (no family exists, or every candidate
is `planned`), and `buildable` says whether the page can be finished. The consumer was auditing 94 families
by hand to learn that a list page has no pagination, filter bar or empty state.
