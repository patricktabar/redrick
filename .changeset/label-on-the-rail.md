---
'@patricktabar/redrick-tokens': patch
'@patricktabar/redrick-themes': patch
---

The label role clears 4.5:1 on the rail, in every preset.

`color.fg.label` was tuned against the canvas and then worn on `bg.sunken` — the surface a group heading actually sits on — where eight of the fourteen light presets measured between **3.95 and 4.48**: redrick 4.45, ember 4.48, jade 4.34, slate 3.95, atelier 4.39, plum 3.95, rose-pine 4.31, violet 3.96.

Each of those now sits at 4.60–4.66 on the rail, and the canvas gets *more* than it had (5.71–5.74). Nothing else about the colour moved: the hue and chroma are untouched, only the lightness comes down half a step, which is why the eyes read it as the same terracotta rather than a new colour.

For themes generated on the fly — the Studio, the MCP server, a consumer's own — the support seed moves from L .52 to L .50 in the light scheme, which buys 4.73–5.03 across the set on the same surface.

`packages/redrick-tokens/test/label-on-the-rail.test.ts` guards it: every preset, both surfaces, 4.5:1, read from the tokens rather than from a rendered page.
