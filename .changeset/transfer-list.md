---
'@patricktabar/redrick-react': minor
---

A TransferList: two panels and one rail.

`TransferList` + `TransferList.Panel` / `Rail`, at `@patricktabar/redrick-react/transfer-list`.

The value is one list — the keys that have been moved — so the caller never parses two arrays back into one. Controlled or not, `targetOrder` decides whether the target panel keeps the order things were moved in or the order of the source.

The panels only select; the rail is the only place with verbs, and its label carries the count ("Move to the right (3 selected)"), because "Move" alone tells a screen reader nothing. Selection is a state of the row — tint, filled dot, a tick at the end — instead of a column of checkboxes, which in a three-hundred-row permissions list is noise.

The search filters a panel without touching the model: a hidden row stays selected, and the footer says "1 of 2 available" so the count never lies. Empty states name the action.

Six unit tests: split and labels, rail disabled until a selection exists, move plus the clearing on both sides, filter without mutation, select-all, and the empty target.
