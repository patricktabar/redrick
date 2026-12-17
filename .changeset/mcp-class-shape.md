---
'@patricktabar/redrick-mcp': patch
---

`check_snippet` and `migrate_classes` judged a class by its **name**, so the form the brief prescribes —
`border-[color:var(--rdk-color-border-subtle)]`, `rounded-[var(--rdk-radius-control)]` — was reported as "no Redrick
equivalent". A gate that flags correct code teaches people to ignore the gate.

Three rules by shape, in this order:

- an **arbitrary value holding a token** resolves to the token, and the token is checked against the shipped set; a
  typo is still reported, and with suggestions, because that is the failure that matters
- **variants** (`group-focus-within:`) are stripped from the head only — the colon inside `[color:var(--rdk-x)]` is
  part of the value, and splitting on it was how the class fell through in the first place
- **layout utilities** (`shrink-0`, `flex`, `items-center`) carry no design decision and are neither mapped nor
  unmapped
