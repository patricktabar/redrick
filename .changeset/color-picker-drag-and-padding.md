---
'@patricktabar/redrick-react': patch
---

ColorPicker: dragging the handle no longer takes the story down, and the swatch sits against the edge.

`writeColor` read `red`/`green`/`blue` from whatever `Color` it was handed. Once the picker is not in the
rgb space — hsl, hsb or oklch — React Aria throws `Unsupported color channel: red` on that read, and the
readout runs on every frame of a drag, so the first pointer move inside the area or on a slider crashed the
render. It now converts with `toFormat('rgb')` first and reads the channels from that.

The trigger's start padding is 4px instead of 8px (`padding-inline: 4px 8px`): the swatch is a chip against
the box's edge, and the extra step read as a gap between the two.
