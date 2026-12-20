---
"@patricktabar/redrick-react": patch
---

Three defects a consumer surfaced, each fixed where it was reported rather than in the app that hit it.

`TextField`: a focused control inside a `Field.Group` painted its own 1px `box-shadow` ring on top of the group's rounded one, so one control showed two rings — the family's focus language saying two things. The group rule clears the control's `border` and `outline` but now also its `box-shadow`, and the `[data-focus-visible]` variant is restated beside it so the suppression reads as deliberate if the rules are ever reordered.

`Schedule`: the month grid rendered `allDay` events as timed chips at `00:00`, while week and day views sent the same event to the all-day lane — one event, two readings depending on the view. The time is now computed only for timed events and the `title` attribute follows. `schedule.md` gains the half prose can prevent: an all-day event's `end` is **exclusive** (`start: D 00:00`, `end: D+1 00:00`), and `end = start` is a zero-length entry.

`TextField`: autofilled controls wear their own background again. Chrome ignores `background` for autofilled fields, so the cover is a 1000px inset shadow filled with the control's own colour, with the `:focus` and `[data-focus-visible]` variants listed so the ring survives autofill — and Firefox's instant-transition half offered only under `prefers-reduced-motion: no-preference`.
