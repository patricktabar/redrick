---
'@patricktabar/redrick-data-table': minor
---

`DataTable` takes `maxHeight` on the plain (non-virtualized) table too: the table body scrolls inside an overlay scroll area with the header columns stuck to the top.

Previously `maxHeight` was only applied when `virtualized` was on. Now any `maxHeight` sets `--rdk-data-table-max-height`, the root becomes an overlay `ScrollArea` on both axes (`data-scroll='y'`) and the inner table wrapper stops capturing the sticky header. Virtualized tables keep their own scroll container.
