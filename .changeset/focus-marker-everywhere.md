---
'@patricktabar/redrick-react': minor
---

`data-rdk-focus` on every part that draws a ring, and a test that keeps the list honest.

#327 marked the five compound controls. This extends the marker to every part that draws or suppresses a focus ring, so
`:where(:focus-visible):not([data-rdk-focus])` is the complete consumer rule: an app's global outline then paints exactly
its own markup, with no Redrick-scoped selector and no family list to keep in step.

`data-rdk-focus="control"` now sits on every single control we ship — button, link, checkbox, radio, switch, slider, tab,
menu item, tree item, segmented option, a table row that takes focus, a select/date/number/time/search field with no group
— as well as on the inner part of a compound control, which is where #327 started. `data-rdk-focus="container"` is
unchanged: the five wrappers that draw one ring for their children.

The list is derived, not remembered. `test/focus-marker-coverage.test.ts` reads every `src/components/*/*.css`, keeps the
selectors that paint an `outline` other than `none` on `:focus-visible` (or React Aria's `[data-focus-visible]`), takes the
class on the element the pseudo sits on, and asserts the same element carries `data-rdk-focus` in the sibling `.tsx`. A new
family that writes a ring and forgets the marker fails by name.

`guides/integration.md` states that the one selector is now the whole answer; `test/focus-marker.test.tsx` gains the
single-control case (a button and a link). Cost: +728 B gzipped js on `redrick-react` (153,266 → 153,994), which puts the
package 394 B over its 153,600 B budget — that number is left for review (see the PR).
