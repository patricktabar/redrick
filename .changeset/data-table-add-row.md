---
'@patricktabar/redrick-data-table': patch
---

DataTable.AddRow now renders the ruled treatment the family was designed around, instead of the half-styled table footer it shipped as.

The slot is a dashed box on all four sides at the control radius, lifted 4px inside the frame and washed with the accent-subtle surface; the trigger is centred, in accent ink, behind a leading `+`. The dashed border is documented in the stylesheet as the deliberate «this row is not real yet» signal — it is the only dashed rule in the family — and the editing state turns the same box solid on the plain canvas.

Patch, not minor: no prop, part, token, class name or accessible name changes. The trigger gains one decorative `aria-hidden` `+` span, so `getByRole('button', { name })` still matches the caller's label exactly; the change is the treatment the stylesheet already claimed to apply.
