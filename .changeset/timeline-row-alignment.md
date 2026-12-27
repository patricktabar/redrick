---
'@patricktabar/redrick-react': patch
---

Timeline: the time, the dot and the title share one line.

Each column carried its own `line-height: normal` and the dot its own 6px offset, so the three centres landed
at 8.6px, 11px and 7.2px from the top of the row. The time and the title now take their role's line height
(label-sm at 11px and label-md at 12px both come to 16px in the type scale) and the dot is centred in that
line box (`margin-block-start: calc((line-height × font-size − 10px) / 2)`). Measured: time centre 37.5px,
dot centre 37.98px, title centre 37.0px.
