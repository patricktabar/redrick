---
'@patricktabar/redrick-react': patch
---

`Table.Root` wraps the table in its own scroll container. A table cannot shrink below its columns'
min-content width, so at a narrow viewport it widened the **page** instead of scrolling itself: the
real-content story measured a 449px table in a 390px viewport with the document at 465px. The wrapper
(`.rdk-table__scroll`) takes `overflow-x: auto`; the table keeps `.rdk-table` and its ref, so selectors and
`scrollIntoView` are unaffected.
