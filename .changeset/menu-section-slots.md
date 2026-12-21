---
'@patricktabar/redrick-react': minor
---

`Menu.SectionLabel` and `Menu.SectionDetail`, and a section header that lays out as a row.

Two children in one header used to flow inline with nothing between them — an account name and a recovery prompt read as
`PATRICKAGGIUNGI UN INDIRIZZO` — because the block had padding and type but no layout. The header is now a flex row with a
gap and `space-between`, and the two slots name themselves: the label keeps the accent, the size and the tracking, the detail
drops the tracking and case and uses tabular numerals.

A bare string as the only child still reads as a label, so existing markup keeps working; the parts are what makes a second
child a detail rather than more label.
