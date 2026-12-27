---
'@patricktabar/redrick-react': patch
---

ProgressBar: the `info` tone, the sixth tone the rest of the system carries.

`PROGRESS_TONES` was `neutral | accent | success | warning | danger` while Badge carries `info` too, so a
caller mapping a status tone onto a progress bar had to fall back to `accent`. `info` now fills with
`--rdk-tone-info-solid`.
