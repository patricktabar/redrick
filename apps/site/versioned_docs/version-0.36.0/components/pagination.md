---
title: Pagination
---

# Pagination

Numbers, arrows, page size and a goto field for the end of a list.

<Canvas name="Playground" family="pagination" />

## Chrome

`labels` is the whole navigation sentence: `previous`, `next`, `goTo`, `pageSize`, `navigation` (the landmark's name),
plus the `pageOf` and `range` functions, so even the summary is the product's wording.

## A keyset list has no page count

A cursor endpoint answers `next_cursor` and no total, so there is no page to number. Root takes an explicit
`mode='keyset'` instead of a `pageCount`:

```tsx
<Pagination.Root
  mode='keyset'
  hasNext={hasNext}
  hasPrev={hasPrev}
  onNext={goNext}
  onPrev={goPrev}
  pageSize={pageSize}
  onPageSizeChange={setPageSize}
/>
```

| Prop               | Type                         | Notes                                                                 |
| ------------------ | ---------------------------- | --------------------------------------------------------------------- |
| `mode`             | `'keyset'`                   | Required. `pageCount` is not accepted on this arm.                    |
| `hasNext`          | `boolean`                    | Whether the core returned a next cursor; disables the next step.      |
| `hasPrev`          | `boolean`                    | Whether the reader can step back; disables the previous step.         |
| `onNext`           | `() => void`                 | Step forward. The caller owns the cursor.                             |
| `onPrev`           | `() => void`                 | Step back.                                                            |
| `pageSize`         | `number`                     | Rows per page, as in paged mode.                                      |
| `onPageSizeChange` | `(pageSize: number) => void` | The size selector renders only when this is passed, as in paged mode. |

Root draws the two steps and — when the caller can act on it — the size selector, and nothing else: no
page numbers, no range line, no goto field. The steps are named "Previous page" and "Next page", never
"Page N of M", because there is no M.

A cursor endpoint must never invent a total. `total`, `page`, `onPageChange`, `siblingCount`,
`hrefForPage`, `compact` and `showGoto` belong to paged mode and are rejected on the keyset arm rather
than silently ignored.

Paged mode is the default (`mode` omitted or `'paged'`) and its DOM, classes, part markers and aria
attributes are unchanged.
