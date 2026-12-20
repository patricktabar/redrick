---
title: Masonry
---

# Masonry

Cards of unequal height, packed into columns.

<Canvas name="Playground" family="masonry" />
<!-- controls: Playground -->

## The trade, named

CSS multi-column does the packing — the browser balances the heights and nothing measures on resize. The price
is **reading order: content flows down each column, not across the rows.** For a ranking, a timeline, or
anything where the next item should be the next one to the right, this is the wrong component: use a grid.

## Rules

- **Always wrap children in `MasonryItem`.** Without `break-inside: avoid` a card splits mid-paragraph across
  two columns.
- **`columns='auto'` with `minColumnWidth`** is the responsive default; a fixed count is for a designed screen.
- **Images need intrinsic dimensions**, or the columns rebalance after load and jump.
