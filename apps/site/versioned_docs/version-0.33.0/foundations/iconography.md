---
title: Iconography
---

# Iconography

Redrick ships two sets, and the difference between them is the point.

- **`@patricktabar/redrick-react/icons`** — 47 control glyphs: chevrons, search, close, more, copy, trash, edit, download,
  upload, filter, lock, user, sign-out, file. Chrome.
- **`@patricktabar/redrick-react/domain-icons`** — 12 glyphs that name a *thing a business has*: a firm, a price book, a quote,
  a certificate. Domain.

They are separate modules so a consumer can tree-shake the twelve without the forty-seven, and because "what the library
guarantees" and "what the domain names" are different promises. The cost, stated: two import paths for one visual family.

## The drawing contract

The twelve are drawn to the geometry they sit beside, not to a fresh grid.

- **24-unit box, 2px stroke, `stroke-linecap: round`, `stroke-linejoin: round`, no fill.** This is Lucide's geometry, and the
  reference is the 47 glyphs in the same row — a 16-grid/1.5px glyph renders *heavier* at 16px than every control in the
  library, so the set would read as a different library the day it landed. The 16px rule is an optical check, not another
  grid: every glyph is looked at at 16 before it merges.
- **2-unit interior radius ceiling.** Two strokes meeting inside the box never turn tighter than 2, or the join pools ink at
  small sizes.
- **One glyph per concept, on every surface.** «Liste Materiali» in the rail and a dialog that mentions materiali draw the
  same path. A concept with two glyphs is two concepts.
- **Name by the noun, not the verb** — `IconBook`, not `IconManagePrices`. The exception is an action that only exists as an
  action (`IconUserPlus`, `IconOrderCheck`).

## The twelve

| glyph | concept | surface |
| --- | --- | --- |
| `IconBuilding` | the firm, the business profile | settings |
| `IconBriefcase` | professionals — accountant, labour consultant | settings |
| `IconBook` | the price book, «Libro Prezzi» | settings, rail |
| `IconChat` | channels — messaging | settings |
| `IconShield` | permissions | settings |
| `IconQuote` | a quote, preventivo | documents |
| `IconInvoice` | an invoice, fattura | documents |
| `IconReceipt` | an expense receipt, ricevuta | documents |
| `IconDelivery` | a delivery note, DDT | documents |
| `IconCertificate` | a certificate — DURC, idoneità | documents |
| `IconUserPlus` | invite a person | action |
| `IconOrderCheck` | generate an order | action |

## Two collisions, ruled

- **Permissions is a shield, never `IconLock`.** A lock is a *state* — "this is closed right now". A settings section wearing
  one looks locked forever, and it survives every later review because it looks deliberate. `IconLock` keeps meaning "locked".
- **Import is `IconUpload`.** One direction per verb: data comes *into* the app. `IconDownload` stays reserved for files
  leaving, and no screen picks the other one.

## Colour belongs to the label and the state, not the glyph

A red trash icon is a state wearing an icon. The glyph takes `currentColor`; the row or button decides the colour, and the
destructive affordance is carried by the label and by tone — never by painting one icon in the set differently.

## What is not in the set

No emoji in UI chrome, and an existing one is a deletion rather than an adoption. No filled tiles: the family is outline
throughout, and a filled glyph reads as selected even when it is not.
