---
title: SegmentedControl
---

# SegmentedControl

Two to five exclusive choices, all visible, one thumb.

<Canvas name="Playground" family="segmented-control" />
<!-- controls: Playground -->

## Not tabs

They look alike and answer different questions. Tabs switch **panels**; a segmented control sets a
**value** — the content below it stays the same, only its filter changes. If choosing an option navigates
or swaps a panel, that is tabs.

## The thumb

One element, measured from the selected item and moved with `translate` + `scale` (`useSlidingIndicator`,
shared with Tabs). A background on the selected button cannot travel, and a CSS transition on `left` would
animate layout on every frame.

## Rules

- **2–5 items.** Six choices are a select; one is a toggle.
- **Labels, not icons alone** unless the icon is unmistakable *and* every item has one.
- **A single selection.** `selectionMode='multiple'` is a toggle group, not this.
- **Keep the label short.** The track is as wide as its content; a long option makes the control a bar.

## Not yet

- **Overflow.** No "more" menu — see Tabs, which has one, for the shape it would take.
- **Vertical orientation.** The hook supports it; the component does not expose it.
