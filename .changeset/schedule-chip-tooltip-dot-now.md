---
'@patricktabar/redrick-react': patch
---

Schedule: the chip's tooltip is the system Tooltip, the dot stays on the first line when the chip wraps, and the
now line stays above a hovered block.

- Month and all-day chips and the event block were spans/divs carrying a native `title` attribute — the browser's
  own bubble, square and without the house caret. They are now React Aria `Button`s wrapped in `Tooltip.Trigger`
  with `Tooltip.Root` (400 ms delay, as the tooltip docs ask), so the value opens on hover and on keyboard focus
  in the system's tooltip. Button chrome is reset in CSS (`border: 0`, `font-family: inherit`, `text-align: start`).
- `.rdk-schedule__chip-dot` is centred on the chip's first line (`align-self: flex-start; margin-block-start:
  calc(0.625em - 3px)`): on hover the chip goes two lines and `align-items: flex-start` left the dot at the top
  edge. Measured: dot centre 9.88px from the chip top = first-line centre 9.88px, in one line and in two.
- `.rdk-schedule__now` z-index 2 → 7, above the hovered/selected block (z 6): hovering an appointment no longer
  hides the time line. Verified with the pointer over the block: `elementsFromPoint` on the line returns the
  now marker first.
