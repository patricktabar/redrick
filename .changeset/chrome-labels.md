---
'@patricktabar/redrick-react': minor
---

`Carousel`, `PromptInput`, `AudioPlayer`, `Banner`, `FloatingPanel`, `SearchField` and the `TransferList` rail take a
`labels` prop. Each carried an `aria-label` literal — `Previous slide`, `Stop generating`, `Seek`, `Dismiss`, `Move
panel`, `Clear search`, `Move between the panels` — with no way to replace it, so a product writing Italian showed
and announced English.

The defaults are unchanged, so adoption is a no-op until a product passes its own words. The static guard that pinned
these seven now expects an empty list: a new literal fails the test, which is the moment to add the prop.
