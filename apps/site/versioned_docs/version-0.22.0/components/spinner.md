---
title: Spinner
---

<!-- controls: Variants -->

# Spinner

A loader is a keyframe with a shape. Four shapes ship, each with a different meaning — the shape is
the message, not decoration.

## Purpose

Before this family every screen drew its own circle: 16 vs 20px, 1px vs 2px stroke, a `border-top`
trick that left a seam, and no reduced-motion rule. One component, one set of durations from the
motion contract, one rule for what happens when the preference is `reduce`.

## Anatomy

```
<Spinner>
└─ span.rdk-spinner[data-variant][data-size]
   └─ (dots | pulse)          parts; pulse also carries a __core
```

## Choosing a variant

| Variant | Means                         | Use it                                  | Do not use it                                                     |
| ------- | ----------------------------- | --------------------------------------- | ----------------------------------------------------------------- |
| `arc`   | work in progress              | buttons, form submits, page loads       | when you are waiting on someone else                              |
| `dots`  | the same, inline              | inside a sentence, a table cell, a chip | where a 14px circle fits better — dots read better at small sizes |
| `comet` | waiting on something external | fetching, queues, third-party calls     | for local work: it implies a dependency                           |
| `pulse` | a state, not a task           | live data, reconnecting, streaming      | for loading data: it never ends by itself                         |

`orbit` is gone: a ring with a satellite on it reads as a gear at 20px, not as loading. `comet` is the
same idea — waiting on something external — drawn as one short arc with a tail that fades to nothing.

## Mono and duo

`tone='duo'` adds a second tone for the parts that are **not** the signal: the fading tail of the arc,
the dots waiting their turn, the tail of the comet, the rings of the pulse. It is a percentage of the
current colour (`--rdk-spinner-tone-b`, default 32%), so it inherits the surface's ink and switches
with the colour mode — no second token to keep in sync.

```tsx
<Spinner tone='duo' />
<Spinner tone='duo' style={{ '--rdk-spinner-tone-b': 'var(--rdk-tone-accent-border)' }} />
```

Set the variable when the ambient colour is not the one you want the second tone built from: a spinner
on an accent button reads well with a white head and a 32% white tail, while a spinner on a page can
take an accent track.

<Canvas name="DuoTone" family="spinner" />

## Usage

```tsx

<Spinner />                                   // arc, md, decorative
<Spinner variant='dots' size='sm' />          // inline
<Spinner variant='comet' label='Loading invoices' />
```

Without `label` the spinner is `aria-hidden`: inside a button or a field the surrounding control
already announces what is happening. With `label` it becomes `role="status"`, and the name is the
announcement.

## Motion

Every shape uses `currentColor` and the token durations (`--rdk-motion-loop-fast` … `-ambient`). Under
`prefers-reduced-motion: reduce` the animation stops and the shape stays: a still arc still says
"busy", the rings of a pulse hide because a frozen pulse looks like a target.

## Accessibility

- A spinner is never the only signal: pair it with a label or a control that changes state.
- Do not remove the pending control from the tab order — React Aria keeps it focusable and announces
  the pending state.

## Not yet

- **Progress with a number.** That is `ProgressBar`, not a spinner.

## Related

Components/Button · Guides/Motion · Components/ProgressBar · Components/Skeleton
