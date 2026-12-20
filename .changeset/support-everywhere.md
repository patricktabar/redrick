---
'@patricktabar/redrick-themes': minor
---

A generated theme carries the support colour.

`generateTheme()` now emits `color.support.10` and the `color.fg.label` alias, so a theme built at runtime — in the studio,
through the MCP tools, or by a consumer — matches the fourteen presets instead of leaving the label role on the accent. The
rule travels with it: the accent's hue rotated 40° on the warm side, nudged clear of the semantic ramps, and a step of the
family's own neutral when the accent is a neutral.

The theme studio's contrast panel checks the new role against the same 4.5:1 floor as the other ink.
