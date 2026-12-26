---
'@patricktabar/redrick-react': patch
---

Button: an outline button hovers in its own tone.

Its border is `--rdk-t-border` — the tone's — while the hover fill was `--rdk-color-bg-hover`, a neutral
grey, so the two read as different materials. The hover is now `--rdk-t-subtle`: the same step the soft
fill sits on, in the button's tone, no new token. Ghost keeps the neutral hover for now — its ink is the
tone's, its fill is not.
