---
'@patricktabar/redrick-react': patch
---

`Spinner` is `tested`: its component variables were already in the CSS (`--rdk-spinner-size`,
`--rdk-spinner-thickness`, `--rdk-spinner-tone-b`), the registry simply never declared them, so the family
read `planned` while shipping. Three tests cover the decorative/announced split, the shape/size/tone
attributes and the part count per variant.
