---
'@patricktabar/redrick-react': minor
---

Every part of a component now says which part it is: `data-rdk-part` next to its class, written by a `part()` helper so
the two cannot drift.

The sweep is complete: **every family** — all 105, 792 part sites — carries the attribute, and a test renders each family
and fails on an `rdk-` class that is neither a modifier nor marked. The value is the class token without its prefix —
`card__header`, not `header` — so a portal'd part keeps its family.

The devtools pair is the point of the attribute: `highlightParts()` boxes every marked part and labels it; `outlineCustom()`
draws everything inside a part that is not one and lists it in the console, which is the answer to "what did the product
add inside our tree?". Both return a cleanup function and add nothing to the page but one overlay.

No visual change and no API change; the DOM gains an attribute per part.
