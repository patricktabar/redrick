---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': patch
---

`@patricktabar/redrick-tokens/density.css` ships three density levels — `compact`, `comfortable`,
`spacious` — as `data-rdk-density` rules that set `--rdk-scale-space` (28px, 32px and 36px controls).
The rules are unlayered so a theme preset cannot pin the scale back to 1, and they leave type size and
radii alone. The layer order in `redrick-react/styles.css` now names `rdk.density` for consumers who
place it inside a layer of their own.
