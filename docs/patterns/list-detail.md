# List and detail — a collection with one open record

intent: list detail table record master detail crud browse inventory search results items records collection customers orders services
when: the user scans a collection and then works on one item at a time; the list is the index of the detail.
priority: the collection first (it is the map), then the selected record, then the record's actions.
sections:
1. Page.Header — the collection's name, a count, one primary action ("New …").
2. SearchField and filters — in the header, above the table, never in a hidden panel.
3. DataTable — the collection. Row press opens the detail; the row is the only interactive target.
4. Detail — a SplitView panel on wide screens, a Dialog or a route on narrow ones. The list must stay visible while the detail is open.
5. Detail actions — destructive last, in the detail's own header.
rhythm: header to table 16px (space-400), between filters and table 8px (space-200), inside the detail 16px blocks (space-400).
type: page title title-lg, count label-sm in fg-muted, row primary body-sm medium, row secondary body-sm in fg-muted, detail title title-md.
avoid: a detail that replaces the list with no way back; a modal on top of a table on top of a page; actions that only exist inside the detail when they apply to the whole list.
sources: nng-proximity, govuk-patterns
checklist:
- The list keeps working while the detail is open (no lost scroll, no lost selection).
- Selection survives filtering; the count says what is selected.
- Every column that can be sorted has a stable default order.
- The empty state of the collection is designed — a first item, not a blank table.

## Why

A list and a detail are one page, not two: splitting them across routes loses the user's place, and
splitting them across modals loses the list's context. The list is the map, the detail is the room.

## What the family gives you

`DataTable` for the collection (row model, selection, sorting), `SplitView` for the wide-screen split,
`Dialog`/`Sheet` for the narrow one, `SearchField` and `SegmentedControl` for the filters, `Breadcrumbs`
when the detail is a route.
