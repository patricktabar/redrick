---
'@patricktabar/redrick-react': patch
---

Calendar: the day cells sit under their weekday initials again, and a range band stays continuous.

`.rdk-calendar__cell` lands on the pressable `div` React Aria renders inside the `<td>` — not on the
cell — while the `<td>` is the whole column. The 32px day square hugged the column's leading edge and
the weekday initials drifted right of the days whenever the table was wider than seven cells; and a wide
table opened a gap between the squares, which broke the range band painted by the cells into separate
squares. The calendar now caps its own width at seven cells plus its padding, and the cell fills its
column (`inline-size: 100%`) with the number centred on both axes. Measured at a 760px container: the
calendar is 248px wide, header centre 53 / 85 / 117px equals cell centre 53 / 85 / 117px, cells 32px
wide with a 0px gap between them.
