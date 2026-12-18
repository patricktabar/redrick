---
title: Persona
---

# Persona

A person as one block: picture, name, a line of context, and optionally something to do with them.

<Canvas name="Playground" family="persona" />
<!-- controls: Playground -->

## It composes Avatar

`Avatar` owns the picture, the initials and the presence dot — a state of the person, not of the row.
`Persona` owns the layout nobody should have to derive twice: the gap, the baseline the name and meta share,
where the name truncates, and what a missing description does to the vertical rhythm.

## Sizes

`xs | sm | md | lg | xl`, matching the avatar ladder. `xs` hides the description: at 20px of picture there is
no second line worth the space. `lg` and `xl` step the name up to the title role.

## Slots

| Slot | Behaviour |
| --- | --- |
| `name` | required; truncates with an ellipsis |
| `description` | optional; one line, truncates, hidden at `xs` |
| `meta` | stays on the name's baseline and never wraps — it is a unit with the name |
| `trailing` | does not shrink, so a menu never gets pushed out by a long name |

## Presence

`online | away | busy | offline`, drawn as a dot and announced as a word. The dot is never the only signal:
a colour-blind reader still gets "Busy" from the accessible name.

## When not to use it

For a comment thread, a table cell or a chat turn, the row is already part of that component — `Comment`,
`Table` and `Message` carry their own person layout. `Persona` is for lists, pickers and profile cards.
