---
'@patricktabar/redrick-react': patch
'@patricktabar/redrick-mcp': patch
---

Composition pilots for the operational dashboard and search/results archetypes, with reference stories and docs pages. `ActionOverlay.Root` and `PropertyGrid.Root` are now non-enumerable aliases so Storybook's public-name walk can traverse the export graph without overflowing; `search_docs` indexes the pattern pages in `content/docs/patterns`.
