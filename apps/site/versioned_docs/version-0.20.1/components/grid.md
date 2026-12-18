---
title: Grid
---

# Grid

As many columns as fit, equal widths, one gap — the layout every product re-writes by hand.

<Canvas name="Playground" family="grid" />
<!-- controls: Playground -->

## Three props, and what each one is for

`minColumn` is the floor: the narrowest a column may be, in any CSS length. The grid fits as many as it can and
shares the rest. `14rem` holds a two-line label without breaking a word; `280px` is a card, `180px` a tile.

`maxColumns` is a ceiling, and it is expressed as a floor on the width — if a column must be at least a third of
the row, `auto-fill` cannot place a fourth. It is the only way to cap a count without a media query.

`columns` is an exact count, for the cases that must not reflow. It wins over both of the others, because a caller
who names a number means it.

`gap` comes from the spacing scale — `none | xs | sm | md | lg | xl` — and `align` is `stretch | start | center`.

## Why not CSS `columns`

CSS multi-column flows content **down** the first column and then the next. It is a print idea that survived on the
web for two jobs: long-form prose, and masonry for items of unknown height.

For a UI it is the wrong instrument:

- the visual order diverges from the tab order, so a keyboard user jumps around the page;
- `column-fill: balance` lets the browser decide the heights, so a row that should line up does not;
- a card cannot span two columns without `column-span: all`, which breaks the flow it exists for;
- and it cannot say what a product actually means, which is "as many 280px cards as fit, equal heights, aligned".

`repeat(auto-fill, minmax(min(var(--rdk-grid-min), 100%), 1fr))` says exactly that, keeps the order you wrote, and
aligns the rows. The `min()` is what keeps a narrow container from overflowing; `1fr` is what lets the last row
share the leftover instead of leaving a hole on the right.

## A Grid is not a collection

`GridList` is a collection component: it owns selection, roving focus and `aria`. `Grid` is a layout, so it renders
a plain `div` and leaves the semantics to whatever you put inside it. A grid of `Card`s is not a `GridList`; a grid
of selectable rows in two dimensions is.
