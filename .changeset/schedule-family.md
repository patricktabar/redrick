---
'@patricktabar/redrick-react': minor
---

`Schedule` — a month, week and day surface for events, deadlines and anything else with a start.

The family is one hook and a set of parts. `useSchedule` owns the window, which day an event lands on,
where a block sits vertically and which lane it takes when two blocks share a slot; the parts —
`Schedule`, `.Header`, `.Title`, `.Nav`, `.ViewSwitcher`, `.Views`, `.MonthGrid`, `.WeekGrid`,
`.AllDayRow`, `.EventBlock` — render only what it returns. The pixels per hour are declared once, in the
hook (`hourHeight`), and the grid reads the same number: a scale in CSS and positions in JS is how a
calendar drifts half an hour on the first density change.

Two events in one slot have one rule: different starts → side by side; the **same** start → the second
stacks over the first as glass, because a 50/50 split of two identical starts leaves neither title
readable. `maxPerDay` turns the rest of a day into «+n altri», and `weekDays` collapses the week to the
three days that fit a phone.

Blocks carry `data-tone`, `data-lane`, `data-short`, `data-selected`; the surface is textured, never the
canvas. Radix-free, RAC-free: it is a grid and a time scale, and the consumer's event model does not need
to be a calendar date.
