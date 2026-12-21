---
'@patricktabar/redrick-tokens': minor
'@patricktabar/redrick-react': minor
---

The `overline` type role, and the two eyebrows that disagreed about it.

`overline` is a label for what follows: the line above a page title, a card's eyebrow. It is `label-sm`'s family, size and
weight, with `text-transform: uppercase` and `letter-spacing: var(--rdk-letter-spacing-overline)` — a new token at `0.08em`,
almost twice `label-sm`'s `0.046em`, because caps have no lowercase to carry the eye between letters.

It exists because `text-transform` is a transformation, not a value: no design token can carry it, so the role has to live in
CSS. That is also what stops each place that wants an overline from inventing its own numbers — `Page.Header` used weight 600
and `0.08em`, `Card.Header` used 500 and `0.04em`. Both now use the role.

`Text` accepts `role='overline'`; `TEXT_ROLES` includes it. Visible change: a card's eyebrow is now heavier and more tracked
than it was — the two headers agree, which is the point.
