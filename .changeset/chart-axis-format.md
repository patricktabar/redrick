---
'@patricktabar/redrick-react-charts': patch
---

Value-axis ticks format through the first series' `format`, falling back to `Intl` thousands
separators, so an axis reads `$32,000` where it used to read `32000`. The data-table disclosure draws
its own arrow (it inherits colour, rotates on open and respects reduced motion) instead of showing the
native `<details>` triangle.
