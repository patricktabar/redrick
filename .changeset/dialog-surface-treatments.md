---
'@patricktabar/redrick-react': minor
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-themes': patch
---

Dialogs gain `Dialog.Header`, an opt-in `dividers` panel that runs full-bleed rules under the header
and over the footer, a `glass` panel fill, and a `shade` on the overlay: `flat`, `blend` (top-to-bottom
gradient) or `glass` (frosted scrim). The title is sans — `title-lg` no longer inherits the headline
serif, because a dialog title announces a task rather than setting a scene.

Surfaces become shared behaviour: `data-rdk-surface='glass|glass-thin'`,
`data-rdk-scrim='flat|blend|glass'` and two gradient washes, backed by a real blur scale
(`--rdk-blur-sm|md|lg|xl`) plus glass fill, glass highlight, and scrim top/bottom stops.
