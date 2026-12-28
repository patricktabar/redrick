---
'@patricktabar/redrick-react': patch
---

ScrollArea: the scrollbar appears on hover.

The default variant's thumb is transparent until the pointer or the keyboard is in the area (`:hover`, `:focus`,
`:focus-within`), and shows its tinted colour then — the gutter keeps its width, so nothing reflows. The
`::-webkit-scrollbar` rules carry the same reveal for Safari, which has no `scrollbar-color`. The overlay variant
already revealed on hover (`autoHide: 'leave'`); the docs now describe both.
