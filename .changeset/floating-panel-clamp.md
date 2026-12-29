---
'@patricktabar/redrick-react': patch
---

FloatingPanel keeps its header inside the window: dragging, resizing or growing content can no longer push the only handle off screen.

The header can never leave the window top or bottom — the body may hang below the bottom edge when the window is shorter than the panel — and horizontally the panel may hang past an edge by `edgeThreshold` pixels (a new prop, 100 by default). The clamp is re-applied on window resize and when the panel itself changes size (ResizeObserver), not only while dragging.
