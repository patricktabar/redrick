---
'@patricktabar/redrick-react': minor
---

`Page.Header` gains `overflowActions` (and `overflowLabel`): the actions that are not the one primary are
rendered behind an icon-only menu trigger, so a long title keeps its measure at 400px instead of being
painted over by a second button. The primary stays in `actions`; everything else is `Menu.Item` children.
