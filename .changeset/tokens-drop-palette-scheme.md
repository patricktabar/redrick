---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': minor
---

tokens: a theme is named by `data-rdk-theme`, and only by that

Every scheme-variant stylesheet carried its own declarations twice: once under `[data-rdk-theme="ember-light"]`
and once, byte for byte, under `[data-rdk-palette="ember"][data-rdk-scheme="light"]`. The second block existed
for a palette+scheme contract that was never documented and never used — on `main` the attribute pair appeared
only in `build.mjs` and in a test asserting the two blocks were equal. Because every family's default variant
*is* its own light and dark, the copy could not diverge; it only cost parse time and bytes.

Removed. `data-rdk-palette` no longer matches, and the `rdk.theme.family` layer is gone from the layer order.
A consumer that wants to switch by family and scheme maps the pair onto the id `presets.json` already
publishes. Files are half the size (`ember-light.css` 55.1k → 27.5k) and a theme load parses 427 declarations
instead of 854.
