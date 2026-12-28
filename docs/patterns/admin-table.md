# Admin table — a collection you operate on

intent: admin table bulk actions manage rows operators moderation queue jobs users accounts audit filter sort select export
when: the user acts on many records at once, and the table is the work surface rather than the index.
priority: the selection state first (it decides every action), then the columns that identify a row, then the actions.
sections:
1. Page.Header — the count ("1,284 users"), the filter summary, one primary action for creation.
2. Filter row — search, then at most two segmented filters, then "more filters" as a ghost. Never a wall of selects.
3. Bulk bar — appears only with a selection: how many, the actions, and a way to clear. It replaces the header actions while active rather than stacking above them.
4. DataTable — identifiers first, status second, numbers tabular, actions last. Column order is stable across sessions.
5. Pagination or virtual scroll — one of the two, never both, and the count says the total.
rhythm: header to filters 16px (space-400), filters to table 8px (space-200), bulk bar 8px above the table, row height from data-density.
type: page title title-lg, count label-sm in fg-muted, header cell label-sm uppercase, cell body-sm, numbers tabular or mono.
avoid: a row of dropdowns as the filter bar; destructive bulk actions next to safe ones with the same weight; selection that survives a filter change without saying so; "select all" that means "select the page".
checklist:
- With a selection, the page states how many rows and whether that is all of them or the current page.
- Every column is sortable or explicitly static; no column looks sortable and is not.
- Destructive bulk actions ask for confirmation with the count in the sentence.
- Row actions are reachable by keyboard, and the row itself is a single tab stop.
sources: nng-hierarchy, govuk-patterns, redrick

## Why

An admin table is a tool, not a report: the cost of a wrong action is a user's data. That is why selection
state is spoken out loud, why destructive actions do not share weight with safe ones, and why "select all"
must say which all it means.

## What the family gives you

`DataTable` (row model, selection, sorting, `meta.align` for numeric columns), `Toolbar` for the bulk bar,
`SearchField` and `SegmentedControl` for filters, `Dialog` for destructive confirmation.
