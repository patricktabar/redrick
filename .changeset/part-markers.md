---
'@patricktabar/redrick-react': minor
---

Every part of a component now says which part it is: `data-rdk-part` next to its class, written by a `part()` helper so
the two cannot drift.

The fields, the pickers and the basic surfaces are swept in this release; the rest follow in batches. The value is the class token
without its prefix — `card__header`, not `header` — so a portal'd part keeps its family.

`@patricktabar/redrick-react/devtools` gains the two functions that make the attribute useful: `highlightParts()`, which
boxes every marked part and labels it, and `outlineCustom()`, which draws everything inside a part that is not one and
lists it in the console. Both return a cleanup function.

No visual change and no API change; the DOM gains an attribute per part.
