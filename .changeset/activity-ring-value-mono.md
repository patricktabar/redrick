---
'@patricktabar/redrick-react-charts': patch
---

ActivityRing: the centre figure is set in the code face.

`78%` was set in `--rdk-font-family-display`; in the middle of a ring it is a reading, not a headline, and code
gives every digit the same advance so a value that ticks up does not shiver. Weight 600 → 500, which is where
the mono face reads at 24px. The caption under it stays in the label face.
