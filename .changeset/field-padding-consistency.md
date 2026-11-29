---
'@patricktabar/redrick-react': patch
---

Single-line controls share one inline padding and one height: text, search, number, select, combo,
date and token fields now read `--rdk-space-control-x`, and the token field's hardcoded 36px box is
`--rdk-space-control-height` like every other control. Text areas follow the same inline padding.
