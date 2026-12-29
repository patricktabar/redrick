---
'@patricktabar/redrick-react': patch
---

`Tabs` enclosed variant follows the theme's control radius instead of a pill.

The enclosed track used `--rdk-radius-pill` unconditionally; it now takes `--rdk-radius-control`, and the selected tab's radius is `max(0px, calc(track - 4px))`, so a theme with a squarer control radius changes the tabs too. `--rdk-tabs-track-radius` still overrides it when a consumer wants a pill.
