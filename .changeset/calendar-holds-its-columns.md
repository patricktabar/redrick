---
'@patricktabar/redrick-react': patch
---

Calendar: the grid keeps seven equal columns at any width.

A day cell was a flex box with a fixed `inline-size` inside a `table-layout: auto` table. Putting
`display: flex` on a `<td>` takes it out of the table box model, so its width stopped following the column:
stretching the calendar left 36px cells inside columns that had grown, the weekday header drifted off the
days above it, and a date range — painted by the cells themselves — broke into separated squares.

The table is `table-layout: fixed` with `inline-size: 100%`, the cell is a cell again and centres with
`text-align`/`vertical-align`, and the band survives because neighbouring cells now meet: measured at 560px
the five range cells abut at 363..429 | 429..495 | 495..561 | 561..627 | 627..694, and the header centres
match the day centres to the pixel at both 300px and 560px.
