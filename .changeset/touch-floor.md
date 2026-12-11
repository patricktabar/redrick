---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': minor
---

Touch floor as a system property. `--rdk-space-touch-floor` (44 px) ships as a token, and under
`@media (pointer: coarse)` the default and small control heights resolve to it — so every field, select,
combo box, date field and button reaches the platform's minimum target without a consumer stylesheet
patching it. `xs` (24 px) stays for dense table rows, which are their own target.
