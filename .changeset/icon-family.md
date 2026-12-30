---
'@patricktabar/redrick-react': minor
---

`Icon` family: documented sizes, tones and inks for glyphs.

`@patricktabar/redrick-react/icon` exports `Icon`, which wraps a glyph with the role size (`sm|md|lg|xl` from `--rdk-icon-size-*`), a separate semantic `tone` (`neutral|accent|danger|success|warning`) and ink role (`inherit|muted|subtle`, default `inherit` = 85% of currentColor), plus an optional `label` for non-decorative icons. The `rdk-icon` class is now a documented part instead of something apps write by hand; listed in the registry and MCP docs.
