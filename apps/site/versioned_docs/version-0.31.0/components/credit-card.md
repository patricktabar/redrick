---
title: CreditCard
---

# CreditCard

A card, as it will be read aloud by someone holding it.

<Canvas name="Playground" family="credit-card" />
<!-- controls: Playground -->

## Masked in the markup, not by CSS

`number` is never written to the DOM: the component derives the last four and renders `••••` for the rest. A
value hidden with `color: transparent` or `-webkit-text-security` is still in the page, still selectable, and
still in a screenshot's accessibility tree.

The same rule applies to the CVC on the back face: only the last digit is drawn.

## Rules

- **`brand` is a word, not a logo.** "Visa" in the corner; a brand mark is a licensed asset, not a component.
- **The gradient is earned.** A payment card is a physical object; it is the one surface in the system allowed
  a gradient, and the ink is chosen against it rather than inherited.
- **This is presentation.** Entering a card is a form with a `TextField` and a Luhn check — not this component.

## The face

The front is laid out the way the object is: the brand in the leading corner, the contactless arcs in the
trailing one, the number across the middle, and — in the trailing corner of the bottom row — the chip above the
two circles. The chip is 44 × 34 on the 340px card, about 13% of its width: the proportion a physical chip has.

The border is a hairline of the card's own ink with a lit top rim and a shaded bottom edge, so the slab reads as
an object with a thickness instead of a coloured rectangle; both follow the face's contrast because they are
mixes of the ink.

The two circles are drawn in the card's ink, never in a brand's colours: `brand` is a word, and a network mark
that claimed red and orange would be a logo we do not own.

## Chrome

The three field labels are the product's, not the card's:

```tsx
<CreditCard number='4242…' expiry='12/29' holder='A. Lovelace' labels={{ holder: 'Intestatario', expires: 'Scadenza', cvc: 'Codice di sicurezza' }} />
```
