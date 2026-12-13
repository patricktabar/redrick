---
'@patricktabar/redrick-tokens': patch
'@patricktabar/redrick-react': patch
'@patricktabar/redrick-data-table': patch
---

Inner surfaces now take their corner from the surface they sit in.

Nested radius is `outer − padding`, so the step is a family, not one number:

- `--rdk-radius-inset-surface` (`radius.surface − space.100`, 8px) for a select or list-box option in
  a 12px popover with a 4px list padding. The two rules used `--rdk-radius-inset` (the 4px control
  step), which is the right arithmetic for a *control* container, not for a popover.
- Menu items already used `surface − space.100`; unchanged.
- Enclosed tabs derive the segment from the track (`pill − space.100`) instead of restating `pill`.
- Menu, table and calendar keep their own expression where the padding is not `space.100`: the
  calendar pads its popover by 12, so its day cells are `surface − space.300` (0px), not a guessed 4.
- The data table paints a row's highlight on its cells, so the header and the last row carry the
  frame's radius; the highlight no longer depends on the scroll box clipping it into shape.

`tools/size-budget.json`: redrick-react CSS 82.0k → 83.0k. Main was already 0.26k over the old
budget; this family adds 0.28k (gzip) and the check is green again.
