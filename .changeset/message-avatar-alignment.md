---
'@patricktabar/redrick-react': patch
---

Message: the avatar is centred on the name and time line instead of sitting 2px below it.

The header is one 16px line (label-sm at 11px × 1.455); the picture was pinned to the top of the turn with a
2px nudge, so a 32px avatar hung below the name. It is now shifted by half a line minus half of itself
(`translate: 0 calc(line-height × font-size / 2 - 50%)`), whatever size the avatar is — and only when a header
is rendered (`:has(.rdk-message__header)`), so a headerless turn keeps the picture at the content's top. The
header itself centres name and time (`align-items: center`) and both carry the label-sm line height.
