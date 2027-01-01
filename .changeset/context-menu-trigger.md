---
'@patricktabar/redrick-react': minor
---

Adds `Menu.ContextTrigger`: a right-click target wrapper that opens the existing `Menu` at the pointer, also on `Shift+F10`, the `ContextMenu` key and platform touch long press. The target is a focus stop by default; Escape and outside clicks dismiss the menu and focus returns to the target. Items, sections, submenus, disabled and destructive states, dismissal and keyboard navigation reuse `Menu` unchanged. `Menu.Trigger` and the rest of the `Menu` API are untouched.
