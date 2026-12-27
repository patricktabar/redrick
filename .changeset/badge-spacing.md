---
'@patricktabar/redrick-react': patch
---

Badge: 8px of side padding instead of 6px, and 6px instead of 4px on `xs` and `2xs`.

At 6px a side the label sat nearly against the pill's rounded ends (a 45px word in a 59px pill, 6px of
padding and the 1px border). The matrix story also asked for `--rdk-space-250`, which is not in the scale
(4 / 6 / 8 / 12 / 16 / 24 …), so its rows had no gap at all: they now use `--rdk-space-300` (12px), and the
pills in a row sit 8px apart (`--rdk-space-200`). The same missing token was fixed in the agent, commit and
message-scroller stories.
