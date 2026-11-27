---
'@patricktabar/redrick-tokens': patch
'@patricktabar/redrick-react': patch
---

Two defects found by composing the families into a real screen (`apps/example`):

- **Dialog backdrop was invisible.** `dialog.css` read `--rdk-color-overlay`, which no token file ever
  emitted, so the overlay computed to `rgba(0,0,0,0)`. There is now a semantic `color.overlay` token
  (40% of `neutral-12`, 60% of `neutral-1` in the dark preset), exposed on the component as the
  documented `--rdk-dialog__overlay` variable.
- **Single-line controls disagreed on height.** Text field, number field and search field were 32px
  while select, combo box and date field hardcoded 36px. All of them now read the new
  `--rdk-space-control-height` token (32px at the default scale), so a form's controls share one height.
