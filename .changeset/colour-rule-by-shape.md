---
'@patricktabar/redrick-mcp': patch
---

`check_snippet` read a hex literal by shape alone, so `(#1014)` in a doc comment was a colour and a file with one ticket
reference could not be checked at all: franco's tree produced 279 matches, 276 of them issue numbers.

The rule is now shape **and** context — comments are stripped first; six and eight digits are always a colour; three and
four digits only when they carry a letter (`#fff`) or sit where a colour is painted (`className=`, `style=`,
`fill=`, `stroke=`, `color:`, `background:`, or inside `[…]`).

Two things that cannot be tokens become **warnings** rather than errors: manifest metadata (`themeColor`,
`background_color`, `theme_color`, `msapplication-TileColor`), because a manifest cannot reference a custom property,
and `rgb()`/`hsl()` literals, because a shadow legitimately spells `rgba(0 0 0 / .08)`.

Measured on franco's own tree at the gate's scope (354 files, `^(app|components|lib|stories)/.*\.(ts|tsx|mjs)$`): the old
rule reported 279 matches; the new one reports **11 errors**, all of them real colour values in files that style live UI,
and 11 warnings (8 `rgb()`/`hsl()` + 3 manifest).

Documented loosening: `const TINT = "#000"` stops being an error, because an all-digit short literal with no colour
context is indistinguishable from an issue reference. The six-digit spelling is unaffected and remains the way to write
it.
