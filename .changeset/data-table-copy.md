---
'@patricktabar/redrick-data-table': minor
---

The copy a product can translate, and a stylesheet rule that was being dropped.

**New:** `selectionBar.selectionLabel` and `selectionBar.clearSelectionLabel` — the bar announced
`${label} selection` and "Clear selection" over visible copy in another language. `emptyLabel` does the same for
the default empty slot: a product that cannot ship "Nothing here yet." used to pass `emptyState={<></>}` and lose
the sentence entirely. The English defaults are unchanged.

**Fixed:** `data-table.css:385` opened a sentence with `   *` and no `/*`. The parser skipped to the next `{` and
dropped the whole `.rdk-data-table__add-row` rule — measured in the built story, the band had
`border-block-start: none` and square bottom corners. It has the dashed rule and the frame's corners again.
