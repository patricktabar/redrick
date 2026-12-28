---
title: Marker
---

# Marker

A labelled point between two things: a checkpoint after a turn, a date between messages, a boundary
between two runs of work.

<Canvas name="Playground" family="marker" />
<!-- controls: Playground -->

## Two variants

| Variant | Shape | Use |
| --- | --- | --- |
| `separator` | a rule, the label, a rule | between turns, between days, between runs |
| `label` | the label alone, left aligned | a heading that must not draw a line |

## Checkpoint is a pattern, not a family

A checkpoint is a `Marker` with a `Button` in `action`:

```tsx
<Marker
  icon={<IconCheck />}
  action={<Button size='sm' emphasis='outline' aria-label='Restore to Renamed Button to Action'>Restore</Button>}
>
  Renamed Button to Action
</Marker>
```

Every checkpoint's button says the same word, so each one needs an `aria-label` that names **its** point:
without it a page with three checkpoints has three buttons called "Restore", and a screen-reader user cannot
tell which one goes where.

Restoring a checkpoint undoes the **thread**, not the world: files, commits and anything else the agent
changed stay as they are. A label that says "Restore" should not imply otherwise.

## Rules are decoration

Both rules are `aria-hidden`, so a screen reader reads the label where it sits and never announces a
separator it cannot use.
