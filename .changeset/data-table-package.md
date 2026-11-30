---
'@patricktabar/redrick-data-table': minor
---

New package: `@patricktabar/redrick-data-table`. TanStack Table owns the row and column model, React
Aria's `Table` owns semantics and keyboard behaviour, and the surface is Notion-style — one hairline
per row, muted header, sticky header and first column, tinted status pills, initials avatars.
Ships cell renderers for title, status, number, date, person and code, sorting, column visibility,
selection with an explicit checkbox column, and an empty state.

Phase one is deliberately read-only: inline editing, row and column drag, grouping and footer
aggregates are state machines, not styles.
