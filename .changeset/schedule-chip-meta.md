---
'@patricktabar/redrick-react': patch
---

Schedule: a month chip and an all-day chip omit `meta` deliberately. The event block keeps the second line
(`title · meta`); a chip is one line — dot, time when there is one, title — because a month cell has room for
two or three single-line chips and a second line would cost it one. The value now rides in the chip's native
`title` attribute instead: `title · meta` on an all-day chip, `title · time · meta` on a timed month chip. No
layout change and no new DOM node; an event without `meta` renders exactly as before. Documented in
`content/docs/components/schedule.md`.
