---
'@patricktabar/redrick-react': patch
---

`CodeEditor` draws its focus ring on the block, not on CodeMirror's inner editor.

The theme put a 2px outline on `.cm-editor` with `outline-offset: -2px`. That element has no corner radius
and sits inside a wrapper that clips, so the ring was a square-cornered rectangle cut off inside the
rounded block: a rounded box with a rectangle floating in it, flush to the border instead of standing
outside it. The ring is now on `.rdk-code-editor:focus-within` — 2px, offset 2px, following the block's
`--rdk-radius-md` — and the theme sets `outline: none` on `.cm-editor.cm-focused`.
