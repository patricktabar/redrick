---
'@patricktabar/redrick-react': patch
---

CodeBlock: the Copy button's icon sits in the icon slot, so the button gap separates it from the label.

The icon was passed as a child, which lands inside `.rdk-button__label` — a span that is not a flex container —
so the icon and "Copy" touched. `startIcon` renders `.rdk-button__icon` beside `.rdk-button__label` inside
`.rdk-button__content` (gap `--rdk-space-100`, 4px).
