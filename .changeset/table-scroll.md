---
'@patricktabar/redrick-react': minor
---

Scrollable Table with a fixed header, and a scroll bar that can stay on screen.

- `Table.Root` takes `maxHeight` (any CSS length). The wrapper becomes an overlay scroll area on both axes (`data-scroll='y'`) and the header columns stick to the top of the scrollport, so body rows scroll under a fixed header with its bottom rule kept.
- `ScrollArea` takes `autoHide` (`leave` default, `never`, `scroll`, `move`) to choose when the overlay bar hides; `never` keeps it visible.
- `FloatingPanel` header no longer draws a focus ring — it is the drag handle, focusable for arrow-key moving but never outlined.
