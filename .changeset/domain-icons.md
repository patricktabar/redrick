---
'@patricktabar/redrick-react': minor
---

`@patricktabar/redrick-react/domain-icons`: twelve glyphs for the things a business has.

A second module beside `icons`, so the chrome set stays 47 and a consumer can tree-shake the twelve: `IconBuilding`,
`IconBriefcase`, `IconBook`, `IconChat`, `IconShield`, `IconQuote`, `IconInvoice`, `IconReceipt`, `IconDelivery`,
`IconCertificate`, `IconUserPlus`, `IconOrderCheck`. The settings menu, the document families and the two actions that needed
a name now have one glyph each.

The contract, written down and tested rather than left to the next author: **24-unit box, 2px stroke, round caps and joins, no
fill** — Lucide's geometry, because these sit in a row with the 47 and a 16-grid/1.5px glyph reads heavier at 16px than every
control in the library. The 16px rule is an optical check, not another grid. Interior joins never turn tighter than 2 units.
`currentColor` only: colour belongs to the label and the state, not the glyph.

Two collisions ruled, and enforced by test where a name can carry it: **permissions is a shield, never a lock** (a lock is a
state), and **import is `IconUpload`** (download stays files leaving).

`content/docs/foundations/iconography.md` carries the contract, the twelve, the rulings and what is deliberately absent;
`Foundations/Domain icons` renders all twelve at 16/20/24 in both schemes beside six chrome icons as the weight reference.
