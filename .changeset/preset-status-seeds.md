---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-themes': minor
---

Status colours now belong to the family instead of being one constant set shared by all fourteen. Each
family picks its temperature inside a hue band — info 235–270°, success 135–170°, warning 58–88°, danger
12–42° — staying at least 18° from its own accent and 30° from another status; the shipped neutral ramp
keeps a third of its cast (`neutralChroma` 0.35) so the canvas comes back to near-neutral.

`vercel` is now `graphite` and `carbon` is now `jade`: the palette names a material, not a company.

`redrick-themes` exports `seedAtHue` and `hueOf`, the two primitives the preset generator uses to place a
status seed.
