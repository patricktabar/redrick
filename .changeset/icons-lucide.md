---
'@patricktabar/redrick-react': minor
'@patricktabar/redrick-tokens': minor
---

Iconography is a system concern now.

- `--rdk-icon-size-sm|md|lg|xl` (12/16/20/24px) join the token set, and a `.rdk-icon` utility maps
  them to a data attribute. Icons are always `currentColor`, so a tone on the parent is the whole API.
- Every hand-rolled SVG and text glyph inside the families is now a Lucide icon: select and combo-box
  chevrons, search magnifier and clear, tag remove, toast and banner dismiss, date-picker calendar,
  calendar navigation and the menu submenu caret. `⋯` in the example's row actions became
  `MoreHorizontal`.
- Lucide is an internal implementation detail: slots stay typed as `ReactNode`, so consumers can pass
  their own icon set without fighting ours.
