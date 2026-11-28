---
'@patricktabar/redrick-tokens': patch
---

`presets.json` now carries each family's palette seeds (`neutral`, `accent`) beside its defaults, so an
authoring tool can start from the same values the shipped CSS was generated from. The theme studio
builds its preset list from the manifest instead of holding its own copy; verified that clicking
Kanagawa, Forest and Crimson changes the generated accent (`#5971a3` → `#2a873b` → `#be3b62`).
