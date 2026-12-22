---
'@patricktabar/redrick-react': minor
---

Stepper: two marker sizes, a `marker` slot, and a connector that joins the indicators.

The 12px marker put an 11px digit against its border — the circle could not hold what it was asked to hold. `md` (default)
is 28px, the smallest that reads at `label-md` with air around it, and `Step` now takes a `marker` slot for an icon, a short
word or a state glyph (`complete`/`error` keep their own glyph unless one is passed). `size='sm'` is a 10px dot with no
inside: the fill and border carry the state, for ribbons where labels live elsewhere.

The connector was a flex sibling of the title, so it could only occupy the width a label left over: long titles shortened
it and the last stretch before each marker stayed empty. It is now positioned on the marker's centre line, from the marker's
edge to the next step's marker. That is also why the horizontal layout puts the title under the indicator — a line at marker
height cannot pass a title that sits on the same row.

Vertically the gutter line now belongs to the step above the one it reaches, so it runs from a marker's bottom edge to the
next marker's top edge including the gap. The old rule measured backwards from the step below, could not know the previous
step's height, and drew a segment that started late and ended inside the marker.

Measured: horizontal line centre matches the marker centre within 1px at every step; marker 28px at `md`, 10px at `sm`;
vertical segment height equals the distance from one marker's bottom to the next marker's top within 1px.
