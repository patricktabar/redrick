---
'@patricktabar/redrick-react': minor
---

A Pagination: numbered pages, one ellipsis rule, arrows that say where they go.

`Pagination` + `Pagination.Item` / `Prev` / `Next` / `Ellipsis`, at `@patricktabar/redrick-react/pagination`.

One family for the row every list ends up hand-rolling. `Root` takes `page` / `pageCount` / `onPageChange` (controlled or not), `siblingCount`, and optionally `pageSize` + `pageSizeOptions` + `onPageSizeChange` and a goto field that clamps to `1…pageCount`. Pass `hrefForPage` and the same row renders anchors instead of buttons, because a page two is a URL and the caller already knows whether it lives in one.

The ellipsis is a rule, not a guess: a window of `2 × siblingCount + 1` numbers around the current page, first and last always visible, a gap only where a number is actually missing. Nine of twenty draws `1 … 8 9 10 … 20`; five pages or fewer draw in full.

The current page is a location, not an action: accent text and an underline hairline instead of a filled square that competes with the page's real primary button. `nav aria-label="Pagination"`, `aria-current="page"` on the current number, "Previous page, 3" on the arrow, and an ellipsis that is `aria-hidden` and outside the tab order.

`compact` collapses the numbers to "Page 4 of 16" for a phone.
