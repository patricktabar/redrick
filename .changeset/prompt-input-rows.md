---
'@patricktabar/redrick-react': minor
---

PromptInput: a `rows` prop for the starting height, and the send icon shares a centre line with the text.

- `rows` (1 by default): the field opens that many lines tall and still grows to `maxRows`. `maxRows` never caps
  below `rows`.
- `.rdk-prompt__textarea` padding 6px → 3px: one line is now 30px, the send button's height, so the arrow and
  the text sit on the same centre line. At 6px the button bottom-aligned 3px below the text line.
- The height math accounts for the 6px total padding (`rows × 24 + 6`).
