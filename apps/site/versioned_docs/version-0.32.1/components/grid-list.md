---
title: GridList
---

# GridList

## GridList

## Purpose

A collection of cards that can be browsed with arrow keys. Use it when each item deserves more than one line — a thumbnail, a title and metadata — but not a full data grid.

## Anatomy

| Part                                | RAC export                 | Responsibility                     |
| ----------------------------------- | -------------------------- | ---------------------------------- |
| `GridList.Root`                     | `GridList`                 | layout, selection mode, `onAction` |
| `GridList.Item`                     | `GridListItem`             | one card; `id` is the value        |
| `GridList.Section / .SectionHeader` | `GridListSection / Header` | grouping across the grid           |

## Usage

```tsx

<GridList.Root
  aria-label='Projects'
  selectionMode='single'
>
  <GridList.Item id='1'>Apollo</GridList.Item>
  <GridList.Item id='2'>Borealis</GridList.Item>
</GridList.Root>;
```

<Canvas name="Playground" family="grid-list" />

## Sections

Section headers span the full row of the grid.

<Canvas name="Sections" family="grid-list" />

## Tokens

| Variable                | Default                      |
| ----------------------- | ---------------------------- |
| `--rdk-grid-list__item` | card padding, border, radius |
| `--rdk-radius-surface`  | card shape                   |

## Accessibility

- Role is `grid`; items are focusable rows, so arrow keys move between cards.
- Selection is announced per item; multi-select adds no checkbox by default — compose one in the content.
- The grid needs a label: a visible heading with `aria-labelledby`, or `aria-label`.

## Composition recipes

**Project cards**

````tsx
<GridList.Root aria-label="Projects" selectionMode="single">…</GridList.Root>```

**Photo picker**

```tsx
<GridList.Root aria-label="Photos" selectionMode="multiple">…</GridList.Root>```

**Grouped results**

```tsx
<GridList.Section><GridList.SectionHeader>Active</GridList.SectionHeader>…</GridList.Section>```

## Do / Don't

| Do | Don't |
| --- | --- |
| Use it for multi-line items | Force a grid on single-line text — ListBox is lighter |
| Keep card heights consistent | Let one card stretch the row |
| Label the grid | Rely on the first item as a title |

## Related

Components/ListBox · Components/Table · guides/layout
````
