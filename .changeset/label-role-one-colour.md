---
'@patricktabar/redrick-react': patch
---

A group label is one role with one colour. The list box, tree, grid list and menu section headers took `fg-muted` — and the menu
took the accent — while the page eyebrow and the rail's section label took `fg-label`, so a search dialog that puts a grouped
result list on a page with an eyebrow showed the same role in two colours, and a consumer could not fix it without overriding DS
parts. All six take `--rdk-color-fg-label`.

The menu section header is the one that needed the ruling: it used the accent on the argument that colour was doing structural
work separating «Publish to» from the destinations it names. That argument predates a label colour, and inside a menu the accent
already means *selected / interactive* — a header wearing it claims a state it does not have.

`label-role.test.ts` enumerates the selectors out of the stylesheets instead of naming them, so a seventh surface fails the test
rather than choosing a fourth colour. `.rdk-card__eyebrow` and the sidebar's `sectionLabelTone` variants are recorded as adjacent
roles and left alone.
