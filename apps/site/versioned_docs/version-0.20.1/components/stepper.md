---
title: Stepper
---

# Stepper

A wizard's sequence: where you are, what is done, what is left.

<Canvas name="Playground" family="stepper" />
<!-- controls: Playground -->

## Status is explicit

`status` is `complete | current | upcoming | error`, and you pass it. Deriving it from the index looks tidy and
makes one real case impossible to express: going back to fix step one. Behind the current step, a completed step
and a reopened one look identical to an index.

## Three states, three glyphs

A tick for complete, a filled number for current, a muted number for upcoming, `!` for error. Colour is the
fourth signal and not the first — a stepper read in greyscale, or by someone who cannot tell the accent from the
ink, still has to work.

The connector fills rather than draws: the line behind the current step is accent, ahead of it is the hairline.
Nothing animates beyond the colour, because a stepper that moves is a stepper you watch instead of the form.

### The current ring needs 2px of air

`data-status='current'` is accent-9 border, accent-11 text, and a
`0 0 0 3px color-mix(in oklch, var(--rdk-color-accent-9) 14%, transparent)` ring — the sanctioned cue for "current".
It is a 3px ring **outside** the box, so it needs at least 2px of surrounding space to land in.

Borrow the recipe on a 6px bar inside a 4px gap and it paints 12px tall, eating 3 of the 4px: it reads as a thicker
bar bleeding into its neighbour, and the meaning is lost. If the surface has no room for the ring, the honest
alternatives are a taller row or a different cue — not shrinking the ring, which is what makes it legible.

`error` is the fourth status: `--rdk-color-fg-danger`, and a `!` rather than a number. It exists in the vocabulary
and no product uses it yet; when one does, the glyph carries the meaning and the colour confirms it.

## Links only where going back is allowed

`href` turns a step into an anchor. Forward steps and the current one stay text: a link to a step that will
refuse you is worse than no link.

## Announcing the change

The component does not announce anything by itself — it cannot tell a re-render from a real move, and a live
region firing on every render is worse than none. `announceStep(current, total, title)` builds the sentence; put
it in your own polite live region when the step changes:

```tsx
<p aria-live='polite' className='sr-only'>{announceStep(2, 4, 'Payment')}</p>
```

Without it, someone who pressed Continue with the keyboard has no idea the page changed.

## Rules

- **Uses `<ol>`**, with `aria-current='step'` on the current item: the order is the meaning.
- **Vertical for forms**, horizontal for a summary — a horizontal stepper with descriptions is a row of squeezed
  paragraphs.
- **The current step is not a filled pill.** One primary action per screen, and on this screen it is the button
  under the form.
