---
'@patricktabar/redrick-react': minor
---

`Menu.Item` gains `icon`, `shortcut` and `emphasis='danger'`, and renders a trailing selection
indicator whose shape follows the role React Aria assigns (checkbox for multiple, radio for single).
Rows use the control height so the density scale reaches menus, the highlight radius is derived from
the surface radius minus the menu inset, presses squeeze 2%, and destructive items take a danger
hover. `data-rdk-texture='grain'` and `data-rdk-gradient='accent-soft|neutral-soft'` join the shared
surface utilities.

The icon set now exports from the package root, and includes `IconCopy`.
