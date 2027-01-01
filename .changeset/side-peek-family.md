---
'@patricktabar/redrick-react': minor
---

Adds the `SidePeek` family: a non-modal resizable right-side detail peek over the current view with a header side/center/full mode switch. Side mode is a labelled non-modal dialog (no focus trap, Escape closes and restores focus to the trigger, outside pointer down leaves it open); center mode composes `Dialog`, full mode composes `Page`, and the narrow-screen fallback composes a modal `Sheet`. The left edge is a keyboard-and-pointer `separator` sharing `SplitView`'s behaviour (`ArrowLeft`/`ArrowRight` 2%, Shift 10%, Home/End, double-click reset, `aria-valuenow` in percent). Switching mode preserves the active item and content scroll position. Parts: `Root`, `Trigger`, `Panel`, `ModeSwitch`; `useSidePeek` exposes the active item, mode and scroll-preserving actions.
