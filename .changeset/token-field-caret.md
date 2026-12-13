---
'@patricktabar/redrick-react': patch
---

The token field's caret gets a slot of its own. At the end of the value the caret sat in the zero-width space
inside the last token's wrapper, so it read as part of the chip; it now clears the last chip by the container gap
plus an input's inline padding (6px at the default scale).
