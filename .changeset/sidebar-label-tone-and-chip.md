---
'@patricktabar/redrick-react': minor
---

sidebar: the section heading is the label role, and the rail's chip covers the footer

**The section label is ochre by default.** A `Sidebar.Section` heading is now painted in
`--rdk-color-fg-label`, the support ink the page eyebrow has used since `#297`, instead of
`--rdk-color-fg-subtle`. This is a visible change for every product that says nothing: the rail's group
headings turn from grey to the family's support colour, and they now agree with the eyebrow above them.
That is why this is a `minor` and not a patch.

`Sidebar.Root` gains `sectionLabelTone?: 'label' | 'accent' | 'subtle'` (default `'label'`), applied as
`data-section-label-tone` on the heading. `subtle` restores the old grey for anyone who wants the heading
to recede; `accent` is there for a product that reads the group as the accent's territory. It is
deliberately not the existing `tone`, which chooses the rail's *surface*.

Measured at `label-sm` on the rail's own surface, which is sunken in light and the scheme-flipped raised
surface in dark — not the canvas: 4.45:1 light (`#a45133` on `#e9e6e6`), 6.54:1 dark (`#e1957a` on
`#252323`).

**The collapsed rail's chip now covers `footer` rows.** The hover/focus handlers lived on the body
element, so a row in `footer` — a sibling of the body — never reached them and the chip stayed empty.
The handlers are now on the rail itself, and the offset is measured against the rail (the chip's own
containing block) for any row, read off the row with `closest`, so a footer row and a nav row produce the
same chip with the same text. Nothing changes for the nav.
