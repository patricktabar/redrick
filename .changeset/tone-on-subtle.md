---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': minor
---

Subtle colour surfaces get their own ink: `--rdk-tone-<x>-on-subtle` (ramp step 10) and
`--rdk-tone-<x>-border-quiet` (step 7). Tags and banners now use them, so a chip reads as tinted
rather than as near-black text inside a pale box with a loud border. `tone.text` (step 11) stays the
role for coloured text on the canvas — links, selected rows, validation messages — where 6:1+ on a
light background is the point. Contrast on the subtle fill: 4.9–5.4:1 for the new ink, 2.0:1 for the
quiet border, which is decorative and never marks a control boundary.
