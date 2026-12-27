---
'@patricktabar/redrick-react': patch
---

Pagination: both step chevrons render at the same size.

`IconChevronLeft` is now registered at `'sm'` beside `IconChevronDown` and `IconChevronRight`, and
`Pagination` passes its own `size` prop to both step icons, so Prev and Next stay matched at `md`
(16px) and `sm` (12px) instead of drifting when a default changes.
