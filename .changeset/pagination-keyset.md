---
'@patricktabar/redrick-react': minor
---

`Pagination.Root` props are now a discriminated union on `mode`. `mode='paged'` — the default — keeps the
current shape and its DOM, classes, part markers and aria attributes unchanged. `mode='keyset'` takes
`hasNext`, `hasPrev`, `onNext` and `onPrev`, does not accept `pageCount`, and renders the two steps and
the size selector with no page numbers, no range line and no goto field, so a cursor endpoint never has
to invent a total. TypeScript rejects `mode='keyset'` together with `pageCount`.
