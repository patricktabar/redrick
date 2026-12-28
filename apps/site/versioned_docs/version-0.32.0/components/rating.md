---
title: Rating
---

# Rating

A whole number between one and `max`, chosen from a row of stars.

<Canvas name="Playground" family="rating" />
<!-- controls: Playground -->

## Stars are radios

The choice is exclusive, so the semantics are a radio group, not a row of buttons: arrow keys move and
select, one tab stop per group, and a screen reader hears "3 stars, radio button, checked". A `button`
with `aria-pressed` would announce eight separate buttons and leave the arrow keys to us.

`label` is required. A row of stars with no name is a quiz.

## Shape carries the state

An empty star is an outline; a filled one is a solid glyph. Colour is the second signal, not the only one:
in greyscale, at 40% zoom, and to a reader who cannot separate amber from grey, the difference survives.

## Half stars

```tsx
<Rating label='Average rating · 128 reviews' value={4.5} isReadOnly />
```

A fraction is drawn by clipping a solid star over the outline — 4.5 shows four stars and half of the fifth.
It is a **display** value, not an input one: the radio underneath still says "5 stars", the keyboard still
moves in whole steps, and a hidden "Rated 4.5 out of 5" carries the exact number to a screen reader. Half
stars are how an average is reported, not how a person rates.

## Rules

- **Whole stars on input.** A half is drawn from a computed value; the keyboard moves in steps of one.
- **`isReadOnly`** for a rating already given — it stays focusable and announced, it just cannot change.
- **`null` means unrated**, which is not zero. Show "Not rated yet" rather than an empty row of stars.
