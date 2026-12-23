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

### The current ring needs 8px of air, not 2

`data-status='current'` is accent-9 border, accent-11 text, and `--rdk-elevation-ring-cue`: a
`0 0 0 var(--rdk-elevation-ring-cue-width) color-mix(in oklch, var(--rdk-color-accent-9) 14%, transparent)` ring, the
sanctioned cue for "current".

The ring is **3px**, and it sits **outside** the box — so it needs 3px of clearance, not 2. Give it two ladder steps (8px)
and it reads as a cue; give it 4px and it reads as a smudge. A surface with no room for the ring does not get a thinner
ring: the ring is what makes the state legible, so the surface changes (a taller row, a different cue) or the recipe is not
borrowed.

That arithmetic is the whole reason the token exists. A 6px bar carrying `--rdk-elevation-ring-cue` paints **12px tall** and
reaches 3px into each side: inside a 4px gap it leaves 1px and bleeds into its neighbour, inside 8px it leaves 5px and reads
as the current item. The clearance equals the width, and the width is `--rdk-elevation-ring-cue-width`.

`Editable` uses the same shape at half strength (`--rdk-elevation-ring-cue-soft`, 7%) because the field is already
bordered. `Avatar`'s double ring is **not** this cue: it is a mask between stacked faces.

The comparison is a story, because prose is what gets skipped: four panels at 4px and 8px in both schemes, with the
measurements printed on them, and the 12px marker beside the 6px bar so the size-relative part needs no explanation.

<Canvas name="Ring Clearance" family="stepper" />

`error` is the fourth status: `--rdk-color-fg-danger`, and a `!` rather than a number. It exists in the vocabulary
and no product uses it yet; when one does, the glyph carries the meaning and the colour confirms it.

## Two sizes, and what the marker can hold

`size='md'` is the default: a 28px circle that holds a number, a tick, or whatever `marker` is given — an icon from
`icons` or `domain-icons`, a two-letter state, a short word. 28px is the smallest circle where `label-md` sits with air
around it; the previous 12px marker put an 11px digit against the border, which is what "too cramped" looked like.

`size='sm'` is a 10px dot with nothing inside. The state is the fill and the border, and nothing else: use it where the
labels live elsewhere, or where four full circles would crowd the row.

```tsx
<Stepper size='sm'>
  <Stepper.Step status='complete' title='Account' />
  <Stepper.Step status='current' title='Review' />
</Stepper>
```

`marker` is ignored at `sm` — a dot has no inside — and `complete`/`error` keep their own glyph at `md` unless you pass
one, because the state has to win over decoration.

## The line joins the indicators

The connector is not the leftover width of a row: it runs on the marker's own centre line, from the marker's edge to the
next step's marker, whatever the label under it is worth. That is why the horizontal layout puts the title **under** the
indicator rather than beside it — a line at marker height cannot pass a title that sits on the same line.

Vertically the line runs down the gutter from one marker's bottom edge to the next marker's top edge, including the gap
between steps, so consecutive segments meet instead of leaving a break.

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
