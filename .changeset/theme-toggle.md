---
'@patricktabar/redrick-react': minor
---

`ThemeToggle` — the three-state scheme control (light → dark → system), built on `useTheme` and the runtime so
there is one copy of the state. `storageKey` is required, the accessible name announces both the current state
and the next action, and `labels` lets the consumer speak its own language. The family ships `tested`, with
`--rdk-theme-toggle-bg`, `-border` and `-glyph` as its variables.
