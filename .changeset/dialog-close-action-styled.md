---
'@patricktabar/redrick-react': patch
---

`Dialog.Close` in a footer is a control again. It carried `rdk-dialog__close-action` — a name chosen so it would not
inherit the corner X's absolute positioning — and no stylesheet rule at all, so a footer Close rendered as a bare
`<button>`: browser border, browser padding, browser font, inside a panel styled down to the last pixel.

It is now a ghost control at the small size: 32px minimum height, the label typography, muted ink, a hover wash and a
focus ring, with no corner positioning.

Found by a consumer on the first day of 0.16.0. The guard is geometric: an e2e measures the rendered button — height,
inline padding, border width, radius — because a presence assertion cannot tell a control from browser chrome.
