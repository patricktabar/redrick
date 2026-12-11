---
'@patricktabar/redrick-themes': minor
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-mcp': minor
---

Neutral chroma is a facet. `neutralChroma` (0–1, default 1) multiplies the OKLCH chroma of the neutral
ramp only — accent, success, warning, danger and info keep theirs — and is applied before the gamut clamp.
At the default every shipped preset regenerates byte-identical, so existing themes, links and token sheets
do not move; at 0 the neutrals are a true grey (C ≤ 0.002).

Shipping with it: **`vercel`** (light + dark), the neutral reference — near-zero chroma neutrals, thin
borders, one restrained accent (`#737373` / `#0070f3`). The preset library is now 28 variants across 14
families, and the regenerated preset files pick up the `info` ramp the emitter gained after 0.2.0 — that
diff is a catch-up, not a colour change to the existing families. The Studio gains a «Neutral chroma»
slider that travels in the share link, the DTCG export and Copy CSS; `generate_theme` accepts the facet
and `get_preset` reports the value the family was generated with.
