---
'@patricktabar/redrick-react': patch
---

The overlay ScrollArea bar is visible again, and the devtools table header keeps its top border.

- `ScrollArea variant='overlay'` passed `theme: 'rdk'` to OverlayScrollbars, which takes the class name itself: no `os-theme-rdk` class matched, and even with it the theme variables sat inside `@layer rdk.components` while the library ships its `.os-scrollbar { --os-size: 0 }` defaults unlayered. The theme now passes `os-theme-rdk` and its variables live in an unlayered `.rdk-scroll-area--overlay .os-scrollbar.os-theme-rdk` rule, so the bar is 8px wide and themed (e2e pins the width).
- The devtools table header carries its own `border-block-start`: the table's outside `box-shadow` frame is clipped where the table's top edge meets the scrollport, which read as a missing top border.
