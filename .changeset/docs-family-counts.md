---
'@patricktabar/redrick-mcp': patch
---

The catalogue counts agree everywhere: 106 families, 293 parts, 68 tested.

- The docs home said 105 families and the gallery counted its cards — 124, once `Content/Chat`, the Foundations and Tools prose pages with stories, and the charts/data-table from other packages were in the list. Storybook's home prints the registry count; the gallery now does too.
- `apps/site/scripts/prepare.mjs`: Foundations, Tools and page-less stories (`Content/Chat`) are not families — they no longer enter `families.json`, so the Components gallery no longer shows them as cards.
- `apps/site/src/components/Gallery.tsx`: the all-sections header shows the registry count (106 families · 293 parts · 68 tested); a section page keeps its own card count.
- `apps/site/src/pages/index.tsx` and `apps/docs/stories/home.tsx`: family counts read `registry.length` instead of 105 or "ninety-seven".
- `content/docs/index.md` and `README.md`: 106 families.
- New guard `tools/docs-counts.mjs` (in `pnpm content:check`): any catalogue-scale claim (≥ 50) of families, parts or tested in `content/docs`, `apps/site/src`, `apps/docs/stories` or the README must equal the registry.
