---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': minor
---

A support colour per family, and the eyebrow that uses it.

Every preset now carries `color.support.10` — a quieter second voice resolved from its own accent (+40° on the warm side
at the eyebrow's lightness, nudged clear of the semantic ramps), and a step of its own ramp where the accent is a neutral.
`--rdk-color-fg-label` aliases it, so a label belongs to the family it is printed in instead of borrowing the accent or a
semantic tone.

`Page.Header` gains an `eyebrow` slot, and `.rdk-page__eyebrow` is the overline style: sans, `label-sm`, `0.08em`
tracking, uppercase. `Avatar` and the tone roles are untouched.
