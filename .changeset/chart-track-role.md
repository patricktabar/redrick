---
'@patricktabar/redrick-tokens': minor
---

`--rdk-chart-track` — the fill for the part of a bar that has not happened yet: a progress row, a schedule, a budget
consumed.

The sheet had no track role, so a consumer hardcoded one (`#ddd2c0`), and every reactive candidate was wrong:
`--rdk-chart-sequential-1` and `--rdk-chart-grid` measure 1.16:1 and 1.24:1 against the light card — a 6px bar you
cannot see — while the categorical seeds are all saturated. The invariant choice is an accident of light mode: on dark
the "future" segments come out louder than the filled ones (13.47:1 against 10.70:1), which inverts what the row means.

The role wants about 1.5:1 against the card face in **each** scheme, which is `--rdk-color-neutral-5` in both. An alias,
not a new ramp step: the value already exists in both ramps, and a border token used as a fill is not a role.

The Charts page says when to reach for it and when not to: the track is the same quantity seen unfilled, and the moment
the empty part is a different *thing* — a target, a capacity, an estimate — it is a second series and takes a
categorical colour.

The Stepper page now states the constraint that made this visible: the `current` ring is 3px outside the box and needs
2px of surrounding space, so the recipe cannot be borrowed onto a 6px bar in a 4px gap.
