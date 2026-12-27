---
'@patricktabar/redrick-react': patch
---

Schedule header: the nav controls are one joined group, and the view switcher stands 16px from it.

- `.rdk-schedule__nav` is the group now — a single hairline around prev / today / next, one seam between
  neighbours, outer corners at the control radius (the ActionButton group's mechanism) — instead of three
  separate bordered boxes with a 4px gap. Focus rings draw inside the button (`outline-offset: -2px`) because
  the group clips at its border.
- `.rdk-schedule__nav` carries `margin-inline-end: var(--rdk-space-200)`, so the granularity switcher sits
  16px from the group (the header's 8px gap plus 8px). Measured in Chromium: nav→switch 16px, seam 1px,
  buttons 32 / 42.6 / 32px wide, group 34px tall.
