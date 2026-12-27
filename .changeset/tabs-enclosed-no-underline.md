---
'@patricktabar/redrick-react': patch
---

Tabs: the enclosed variant no longer paints the sliding underline.

`enclosed` marks the selected tab with its own pill, so rendering the indicator doubled the signal and its inline opacity write beat the stylesheet rule meant to hide it. `Tabs.List` now omits the indicator for `enclosed`; `line` and `soft` keep the sliding underline exactly as before. The list divider is already cleared on the filled variants, so no stray line remains.
